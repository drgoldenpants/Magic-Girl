// ---------- the glade of the take-off, close by: one sun with real shadows, a meadow of single blades, flowers with petals, and trees grown branch by branch ----------
// Everything stands in world T's axes (metres, +y up, she sets out towards -z). Colours of leaf and shade are the train scene's (TCOL, 36_train.js).
//  GLADE.shadow(f,U,extra)  the shadow map of this picture; extra(prog) draws what else throws shade     GLADE.U  its uniforms, for every shader with G_GSH
//  GLADE.draw(f,U)          trees, bushes, grass and flowers
const G_GSH=`uniform sampler2DShadow uGS;uniform mat4 uGM;
float gtap(vec3 s){return texture(uGS,s);}
// share of the sun that reaches a place (r: softness in metres, b: how far in front of it a leaf must be)
float gsh(vec3 p,float r,float b){vec3 q=p+uSun*b,s=(uGM*vec4(q,1.)).xyz*.5+.5;float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y));if(e<=0.||s.z>1.)return 1.;float k=r/44.,v=0.;
 v+=gtap(s)+gtap(s+vec3(.92,.38,0.)*k)+gtap(s+vec3(-.38,.92,0.)*k)+gtap(s+vec3(-.92,-.38,0.)*k)+gtap(s+vec3(.38,-.92,0.)*k)+gtap(s+vec3(.35,.35,0.)*k)+gtap(s+vec3(-.35,-.35,0.)*k)+gtap(s+vec3(-.40,.35,0.)*k);
 return mix(1.,v/8.,smoothstep(0.,.05,e));}
`;
// the light of her magic on what stands near her
const G_MAG=`uniform vec3 uHer;uniform float uMagic;vec3 magicOn(vec3 p,float k){vec3 q=p-vec3(uHer.x,p.y,uHer.z);return vec3(1.,.70,.30)*uMagic*exp(-dot(q,q)/1.4)*k;}
`;
// What the wind does to a plant is the same for all its corners: it is worked out once for each plant (lean, band, wake), kept in a buffer and read by the corners. The formulas are those of G_TWIND and G_LEAN, the picture is the same
//  GUST.vs(text)  the vertex shader (grass: instance at 1, 2; flowers: at 3, 4) reading the buffer     GUST.blow(list, U)  fills it for the squares {m: Mesh} that are drawn next
const GUST=(()=>{const P=[];
 const prog=(k,src)=>P[k]||=(()=>{const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,src,'gust.vs'));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,FS_HEAD+'void main(){}','gust.fs'));gl.transformFeedbackVaryings(p,['oW'],gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error('gust link: '+gl.getProgramInfoLog(p));return{p,r:gl.getUniformLocation(p,'uRing[0]'),t:gl.getUniformLocation(p,'uT')};})();
 let head='';
 return{head:h=>head=h,
  vs(s){const f=!s.includes('lean(iP.xz,iQ.y)'),R=(a,b)=>{if(!s.includes(a))throw new Error('38i: no wind, '+a);s=s.replace(a,b);};R('layout(location=0)in ','layout(location='+(f?5:4)+')in vec4 iW;layout(location=0)in ');R(f?'lean(iP.xz,iQ.z)':'lean(iP.xz,iQ.y)','iW.xy');if(!f){R('band(iP.xz)','iW.z');R('wake(iP.xz)','iW.w');}return s;},
  blow(L,U){if(!L.length)return;const g=gl,f=L[0].m.count>12&&!L[0].m.idx,o=prog(f?1:0,`#version 300 es
precision highp float;layout(location=0)in vec4 iP;layout(location=1)in vec4 iQ;out vec4 oW;
${head}void main(){oW=vec4(lean(iP.xz,iQ.${f?'z':'y'}),band(iP.xz),wake(iP.xz));gl_Position=vec4(0.);}`),was=g.getParameter(g.CURRENT_PROGRAM);
   g.useProgram(o.p);if(U.uRing)g.uniform2fv(o.r,U.uRing);if(U.uT!=null)g.uniform1f(o.t,U.uT);g.enable(g.RASTERIZER_DISCARD);
   for(const{m}of L){if(!m.gu){const l=f?3:1,st=f?32:40;g.bindVertexArray(m.vao);const ib=g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),wb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,wb);g.bufferData(g.ARRAY_BUFFER,m.inst*16,g.DYNAMIC_COPY);g.enableVertexAttribArray(l+(f?2:3));g.vertexAttribPointer(l+(f?2:3),4,g.FLOAT,false,16,0);g.vertexAttribDivisor(l+(f?2:3),1);
     const v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,ib);for(const i of[0,1]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,st,i*16);}g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,null);
     const fo=g.createTransformFeedback();g.bindTransformFeedback(g.TRANSFORM_FEEDBACK,fo);g.bindBufferBase(g.TRANSFORM_FEEDBACK_BUFFER,0,wb);g.bindTransformFeedback(g.TRANSFORM_FEEDBACK,null);g.bindBuffer(g.TRANSFORM_FEEDBACK_BUFFER,null);m.gu={v,fo};}
    g.bindVertexArray(m.gu.v);g.bindTransformFeedback(g.TRANSFORM_FEEDBACK,m.gu.fo);g.beginTransformFeedback(g.POINTS);g.drawArrays(g.POINTS,0,m.inst);g.endTransformFeedback();}
   g.bindTransformFeedback(g.TRANSFORM_FEEDBACK,null);g.disable(g.RASTERIZER_DISCARD);g.bindVertexArray(null);g.useProgram(was);}};})();
const GLADE=(()=>{let S=null;
 const px=z=>.25*Math.sin(z*.19)+2.6*Math.sin(z*.047+1)-2.19+.0008*z*z*(z<0?1:0),SW_=44,CEN=[0,1.5,-9];
 // ---- the sun's eye
 const sunM=u=>{const z=u,x=V.norm(V.cross([0,1,0],z)),y=V.cross(z,x),c=CEN,R=SW_/2,D_=46;// orthographic: x, y across, depth along the sun
  const r=[x[0]/R,y[0]/R,-z[0]/D_,0,x[1]/R,y[1]/R,-z[1]/D_,0,x[2]/R,y[2]/R,-z[2]/D_,0,0,0,0,1];r[12]=-V.dot(x,c)/R;r[13]=-V.dot(y,c)/R;r[14]=V.dot(z,c)/D_;return r;};
 // ---- trees. A spray: place, direction | length, cell of the sheet, how far out, rank of tone; wood: place, normal | along, round, 15
 const grow=R=>{const g=()=>Math.sqrt(-2*Math.log(1-R()*.999999))*cos(TAU*R()),L=[],W_=[],wi=[];
  const tube=(P,r0,r1,n=8)=>{const o=W_.length/8,m=P.length,rd=Math.max(r0,r1)<.06?0:Math.max(1,Math.round((r0+r1)*PI));let len=0,lx=null;for(let i=0;i<m;i++){const a=P[max(i-1,0)],b=P[min(i+1,m-1)],t=V.norm(V.sub(b,a)),x=V.norm(lx?V.mad(lx,t,-V.dot(lx,t)):V.cross(Math.abs(t[1])>.9?[1,0,0]:[0,1,0],t)),y=V.cross(t,x);lx=x;if(i)len+=V.len(V.sub(P[i],P[i-1]));
     for(let k=0;k<=n;k++){const q=k/n*TAU,d=V.add(V.mul(x,cos(q)),V.mul(y,sin(q))),r=mix(r0,r1,i/(m-1));W_.push(...V.mad(P[i],d,r),...d,len+(P[0][0]*3.7+P[0][2]*1.9)%2,k/n+2*rd);}}
   for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=o+i*(n+1)+k;wi.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}};
  const tubeV=(P,Q,n,sw)=>{/* sw: how much a place sways, kept in the length of the normal */const o=W_.length/8,m=P.length,rd=Q[0]<.03?0:Math.max(1,Math.round(2*Q[0]*PI));let len=0,lx=null;for(let i=0;i<m;i++){const a=P[max(i-1,0)],b=P[min(i+1,m-1)],t=V.norm(V.sub(b,a)),x=V.norm(lx?V.mad(lx,t,-V.dot(lx,t)):V.cross(Math.abs(t[1])>.9?[1,0,0]:[0,1,0],t)),y=V.cross(t,x);lx=x;if(i)len+=V.len(V.sub(P[i],P[i-1]));
     for(let k=0;k<=n;k++){const q=k/n*TAU,d=V.add(V.mul(x,cos(q)),V.mul(y,sin(q)));W_.push(...V.mad(P[i],d,Q[i]),...V.mul(d,1+(sw?sw[i]:0)),len+(P[0][0]*3.7+P[0][2]*1.9)%2,k/n+2*rd);}}
   for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=o+i*(n+1)+k;wi.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}};
  // a bough from a to b that sags a little and winds
  const bough=(a,b,sag,wob,n=5)=>{const P=[];for(let i=0;i<=n;i++){const t=i/n,w=sin(t*PI)*wob;P.push([mix(a[0],b[0],t)+g()*w,mix(a[1],b[1],t)-sag*sin(t*PI)+g()*w*.6,mix(a[2],b[2],t)+g()*w]);}return P;};
  // a clump of leaves round c, half sizes r, as seen from the middle m of the crown
  const clump=(c,r,m,dens,sz,tone,sun)=>{const N=Math.max(6,Math.round(dens*(r[0]*r[2]+r[0]*r[1]*2)*3.2/(sz*sz*.55)));
   for(let k=0;k<N;k++){let e=V.norm([g(),g()*.9+.18,g()]);const out=R()<.16,d=out?mix(1.02,1.26,R()):mix(.62,1.05,Math.sqrt(R())),bump=1+.16*(noise3(e[0]*2.3+c[0]*3,e[1]*2.3+c[1],e[2]*2.3+c[2]*3)-.5)*2,p=[c[0]+e[0]*r[0]*d*bump,c[1]+e[1]*r[1]*d*bump,c[2]+e[2]*r[2]*d*bump];
    const o=V.norm(V.sub(p,m)),n=V.norm([e[0]*.7+o[0]*.5,e[1]*.7+o[1]*.4+.12,e[2]*.7+o[2]*.5]),dir=V.norm([e[0]+g()*.45,e[1]*.7+.25+g()*.35,e[2]+g()*.45]);
    L.push(...p,sz*mix(.72,1.25,R()),...dir,6+floor(R()*1.999)+clamp(mix(.25,1,(d-.62)/.42)*mix(.55,1,clamp(.5+.6*e[1],0,1)),0,.99)*.999,...n,clamp(tone+(R()-.5)*.55,0,1),sun*mix(.62,1.30,R()));}};
  return{L,W_,wi,g,tube,tubeV,bough,clump,R};};
 // an old leaf tree: trunk with flared foot, four to seven boughs, branches, and clumps of leaves at their ends
 function oak(G_,x,z,H,W2,det){return LEAFS.tree(G_,x,z,H,W2,det);}
 function oak0(G_,x,z,H,W2,det){const{R,g,tube,bough,clump}=G_,y0=TAKEOFF.ground(x,z),fork=H*mix(.24,.34,R()),lean=[g()*.03*H,g()*.03*H],tr=H*.030+.03,top=[x+lean[0],y0+fork,z+lean[1]],m=[x+lean[0]*1.3,y0+H*.62,z+lean[1]*1.3],tone=.25+.5*R(),sun=.85+.3*R();
  {const P=[[x,y0-.15,z],[x+lean[0]*.1,y0+.10,z+lean[1]*.1],[x+lean[0]*.3+g()*.03,y0+fork*.35,z+lean[1]*.3+g()*.03],[x+lean[0]*.7+g()*.03,y0+fork*.7,z+lean[1]*.7],top];tube(P.slice(0,2),tr*1.9,tr*1.28,12);tube(P.slice(1),tr*1.28,tr*.86,12);
   for(let k=0;k<5;k++){const a=k/5*TAU+R();tube([[x+cos(a)*tr*.5,y0+.22,z+sin(a)*tr*.5],[x+cos(a)*tr*1.7,y0+.05,z+sin(a)*tr*1.7],[x+cos(a)*tr*3.1,y0-.05,z+sin(a)*tr*3.1]],tr*.55,tr*.14,6);}}
  const nb=5+floor(R()*2.5),ph=R()*TAU;
  for(let i=0;i<nb;i++){const a=ph+i*2.39996+g()*.2,u=i===0?.05:mix(.42,.92,R()),up=i===0?.86:mix(.36,.80,R()),e=[m[0]+cos(a)*W2*u*.80,y0+H*up,m[2]+sin(a)*W2*u*.80],B=bough(top,e,-.05*H*(u>.5?1:0),.05*H*.4);/* it grows out of the trunk */tube([[mix(x,top[0],.62)+cos(a)*tr*.12,mix(y0,top[1],.62),mix(z,top[2],.62)+sin(a)*tr*.12],[mix(x,top[0],.86)+cos(a)*tr*.30,mix(y0,top[1],.86),mix(z,top[2],.86)+sin(a)*tr*.30],V.add(B[0],[cos(a)*tr*.55,tr*.25,sin(a)*tr*.55]),...B.slice(1)],tr*.60,tr*.20,8);
   const nk=2+floor(R()*2.4);for(let k=0;k<=nk;k++){const s=k===nk?B[B.length-1]:B[2+floor(R()*(B.length-3))],q=a+(k===nk?0:g()*.9),l=W2*mix(.20,.42,R()),b=k===nk?s:[s[0]+cos(q)*l,s[1]+H*mix(.0,.13,R()),s[2]+sin(q)*l];if(k<nk)tube(bough(s,b,0,.02*H,3),tr*.24,tr*.08,5);
     // the crown is round: what would stand out of it is drawn in
     const d=V.sub(b,m),f=Math.hypot(d[0]/W2,d[1]/(H*.40),d[2]/W2),c=f>.80?V.mad(m,d,.80/f):b,r=W2*mix(.27,.40,R());clump(c,[r,r*.74,r],m,.92*det,.43/Math.sqrt(det),tone+(R()-.5)*.3,sun);}}
  // the cap and the skirts between the boughs
  for(let i=0;i<7;i++){const a=ph+i*2.39996,u=Math.sqrt((i+.2)/7)*.62,r=W2*mix(.30,.40,R());clump([m[0]+cos(a)*W2*u,y0+H*(.64+.22*(1-u*1.3)),m[2]+sin(a)*W2*u],[r,r*.72,r],m,.85*det,.43/Math.sqrt(det),tone+(R()-.5)*.3,sun);}}
 // a bush: clumps on the ground
 function bush(G_,x,z,h,w,det){return LEAFS.bush(G_,x,z,h,w,det);}
 function bush0(G_,x,z,h,w,det){const{R,clump}=G_,y0=TAKEOFF.ground(x,z),n=3+floor(w*3),m=[x,y0+h*.1,z],tone=.15+.6*R();for(let i=0;i<n;i++){const a=i*2.39996+R(),u=Math.sqrt((i+.1)/n)*.72,r=w*mix(.40,.58,R()),hh=h*mix(.42,.60,R())*(1-.35*u);clump([x+cos(a)*w*u,y0+hh*.72,z+sin(a)*w*u],[r,hh,r],m,.95*det,.25/Math.sqrt(det),tone+(R()-.5)*.25,1);}}
 // ---- flowers: triangles with [place, normal, colour, kind] - kind 0 petal, 1 leaf and stem, 2 heart
 const flower=()=>{const v=[];const put=(p,n,c,k)=>v.push(...p,...n,c[0]/255,c[1]/255,c[2]/255,k),tri=(a,b,c,ca,cb,cc,k)=>{const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));put(a,n,ca,k);put(b,n,cb||ca,k);put(c,n,cc||ca,k);};
  // a petal as a small sheet: P(u along, w across -1..1) and its colour
  const sheet=(P,nu,nw,col,k)=>{for(let i=0;i<nu;i++)for(let j=0;j<nw;j++){const a=P(i/nu,j/nw*2-1),b=P((i+1)/nu,j/nw*2-1),c=P((i+1)/nu,(j+1)/nw*2-1),d=P(i/nu,(j+1)/nw*2-1),q=(i+.5)/nu,C0=col(i/nu),C1=col((i+1)/nu);tri(a,b,c,C0,C1,C1,k);tri(a,c,d,C0,C1,C0,k);}};
  const stem=(P,r0,r1,c0,c1)=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ra=mix(r0,r1,i/(P.length-1)),rb=mix(r0,r1,(i+1)/(P.length-1)),C=t=>[0,1,2].map(k=>mix(c0[k],c1[k],t)),ca=C(i/(P.length-1)),cb=C((i+1)/(P.length-1));for(let k=0;k<4;k++){const q=k/4*TAU,s=(k+1)/4*TAU,A=(o,r,e)=>[o[0]+cos(e)*r,o[1],o[2]+sin(e)*r];const n0=[cos(q),0,sin(q)],n1=[cos(s),0,sin(s)];for(const[p,n,c]of[[A(a,ra,q),n0,ca],[A(b,rb,q),n0,cb],[A(b,rb,s),n1,cb],[A(a,ra,q),n0,ca],[A(b,rb,s),n1,cb],[A(a,ra,s),n1,ca]])put(p,n,c,1);}}};
  // a leaf from p in direction a, length l, half width w, rising by up and drooping
  const leaf=(p,a,l,w,up,c)=>sheet((u,s)=>{const W=w*Math.pow(sin(PI*min(1,u*.93+.05)),.8)*s,r=l*u;return[p[0]+cos(a)*r-sin(a)*W,p[1]+up*l*sin(u*2.2)-.25*l*u*u+abs(s)*w*.35,p[2]+sin(a)*r+cos(a)*W];},4,2,u=>[c[0]*(.7+.5*u),c[1]*(.7+.5*u),c[2]*(.7+.4*u)],1);
  // the head's frame: tilted by t towards a, its middle at o
  // Open the heads wider, keeping the centre of each flower on its stem.
  // The larger petal shapes survive both the fast pass and the distant view.
  const frame=(o,t,a)=>{const n=[sin(t)*cos(a),cos(t),sin(t)*sin(a)],x=V.norm(V.cross(n,[sin(a),.01,-cos(a)])),y=V.cross(n,x);return(q,r,h)=>V.add(o,V.add(V.mul(n,h),V.add(V.mul(x,cos(q)*r*1.62),V.mul(y,sin(q)*r*1.62))));};
  const dome=(F,r,h,c0,c1,k=2,h0=0)=>{const A=10,B=3;for(let j=0;j<B;j++)for(let i=0;i<A;i++){const P=(i,j)=>{const e=j/B*PI/2;return F(i/A*TAU,r*cos(e),h0+h*sin(e));},C=j=>[0,1,2].map(k=>mix(c0[k],c1[k],j/B));tri(P(i,j),P(i,j+1),P(i+1,j+1),C(j),C(j+1),C(j+1),k);tri(P(i,j),P(i+1,j+1),P(i+1,j),C(j),C(j+1),C(j),k);}};
  return{v,put,tri,sheet,stem,leaf,frame,dome};};
 const GS=[62,104,44],GL=[104,148,62];
 // each kind once, in metres, foot at the origin; [mesh, height]
 const KINDS=[
  // ox-eye daisy
  ()=>{const F=flower(),R=rng(11),H=.27,t=.42,o=[.022,H,.0];F.stem([[0,0,0],[.004,H*.4,.004],[.012,H*.75,.002],o],.0021,.0016,GS,GL);for(let i=0;i<5;i++)F.leaf([.003,.02+i*.035,.002],i*2.4,.05-.004*i,.007,.5,[70,118,48]);const Q=F.frame(o,t,0);
   const n=17;for(let i=0;i<n;i++){const a=i/n*TAU+(R()-.5)*.10,l=.0265*mix(.9,1.08,R()),d=mix(-.10,.18,R()),tw=(R()-.5)*.5;F.sheet((u,s)=>{const w=.0043*Math.pow(clamp(sin(PI*min(1,u*.80+.17)),0,1),.6)*(u>.97?.55:1)*s;return Q(a+w/(.004+l*u)*1.0,.0055+l*u,.002+d*l*u*u-.10*l*u*u*u+tw*w-abs(s)*.0007);},4,2,u=>u<.15?[232,228,190]:[252,250,244],0);}F.dome(Q,.0082,.0052,[222,150,20],[255,206,44],2,.0005);F.dome((q,r,h)=>Q(q,r,-h),.0068,.006,[92,132,60],[70,112,48],1);return[F.v,H];},
  // poppy: a deep cup of four petals that lap over each other, on a stem that carries it over the grass (it was a flat red plate with blades through it)
  ()=>{const F=flower(),R=rng(12),H=.395,o=[.03,H,.01];F.stem([[0,0,0],[-.012,H*.35,.0],[-.006,H*.7,.004],[.014,H*.92,.008],o],.0018,.0014,[84,116,58],[120,140,74]);for(let i=0;i<6;i++)F.leaf([-.004,.01+i*.02,0],i*2.4,.085-.006*i,.011,.55,[78,122,58]);const Q=F.frame(o,.22,1.1);
   for(let i=0;i<4;i++){const a=i/4*TAU+.2,l=i%2?.031:.034,lift=i%2?1.02:.90;F.sheet((u,s)=>{const w=1.02*Math.pow(clamp(u*1.15,0,1),.5)*s,r=.004+l*.86*Math.sin(u*1.75)*(1-.06*s*s),wr=.0016*sin(s*9+i*2)*u*u+.0010*sin(u*22+s*5+i);return Q(a+w*.88,r,lift*l*(u*.18+u*u*.92)*(1-.10*s*s)+wr+(i%2?.0015:0));},6,7,u=>u<.2?[52,16,30]:u<.5?[190,28,20]:u<.85?[226,44,26]:[242,74,42],0);}F.dome(Q,.0062,.0085,[60,76,52],[128,148,88],2);for(let i=0;i<18;i++){const a=i*2.4,r=.008+.004*R();F.tri(Q(a,.005,.002),Q(a+.1,r,.009),Q(a-.1,r,.0095),[40,26,44],[26,20,34],[26,20,34],2);}return[F.v,H];},
  // cornflower
  ()=>{const F=flower(),R=rng(13),H=.33,o=[.02,H,-.01];F.stem([[0,0,0],[.006,H*.4,.0],[.012,H*.8,-.006],o],.0017,.0013,[96,128,84],[118,146,98]);for(let i=0;i<7;i++)F.leaf([.003+i*.001,.03+i*.034,0],i*2.4,.075-.006*i,.0036,.9,[104,138,92]);const Q=F.frame(o,.3,-1.);
   F.dome((q,r,h)=>Q(q,r,h-.013),.0062,.012,[74,104,58],[104,128,70],1);for(let i=0;i<10;i++){const a=i/10*TAU+R()*.1,l=.021,up=mix(.35,.6,R());for(let e=-1;e<=1;e++)F.sheet((u,s)=>{const w=(.0010+.0052*u*u)*s;return Q(a+e*.15*u+w/(.005+l*u)*.9,.004+l*u*(1-.06*abs(e)),up*l*u-.18*l*u*u*u+.001*e*u);},3,1,u=>u<.3?[96,82,196]:[60,92,232],0);}for(let i=0;i<16;i++){const a=i*2.4,r=.0055*Math.sqrt(i/16);F.tri(Q(a,r*.6,.001),Q(a+.35,r+.0012,.010),Q(a-.35,r+.0012,.0095),[88,40,130],[120,60,170],[120,60,170],0);}return[F.v,H];},
  // buttercup: three blossoms on a forked stem
  ()=>{const F=flower(),R=rng(14),H=.25;for(const[b,x,z,h]of[[.5,.035,.01,H],[.42,-.03,.025,H*.88],[.6,.0,-.035,H*.95]]){const o=[x,h,z];F.stem([[0,0,0],[x*.1,H*b*.6,z*.1],[x*.45,H*b+.03,z*.45],o],.0015,.0011,GS,GL);const Q=F.frame(o,.25,R()*6);for(let i=0;i<5;i++){const a=i/5*TAU;F.sheet((u,s)=>Q(a+.66*Math.pow(u,.45)*s*(1-.25*u*u),.0015+.0118*Math.sin(u*1.4),.0130*u*u+.0012*(1-s*s)),3,3,u=>u<.3?[226,170,14]:[255,214,30],0);}F.dome(Q,.0035,.004,[206,188,40],[232,206,50],2);}for(let i=0;i<6;i++)F.leaf([0,.01+i*.012,0],i*2.4,.055,.012,.6,[74,122,46]);return[F.v,H];},
  // red clover
  ()=>{const F=flower(),R=rng(15),H=.19,o=[.012,H,.006];F.stem([[0,0,0],[.002,H*.5,.002],o],.0018,.0015,GS,GL);for(let k=0;k<3;k++){const a0=k*2.1,p=[cos(a0)*.012,H*(.30+.16*k),sin(a0)*.012];for(let i=0;i<3;i++)F.leaf(p,a0+(i-1)*1.0,.026,.0095,.35,[78,132,60]);}const Q=F.frame(o,.1,0);
   for(let i=0;i<64;i++){const e=(i+.5)/64*1.75-.1,a=i*2.39996,s=sin(min(e,PI*.62)),c=cos(min(e,PI*.62)),r=.0125,A=(k,d)=>Q(a+k,s*(r*k*0+d),.004+c*d*1.05);F.tri(A(-.22,r*.55),A(.22,r*.55),A(0,r*1.22),[226,170,200],[226,170,200],[206,84,146],0);F.tri(A(-.30,r*.7),A(.05,r*.7),A(-.1,r*1.12),[238,196,214],[238,196,214],[220,110,164],0);}return[F.v,H];},
  // lupin: a tall spike of small bells over fingered leaves
  ()=>{const F=flower(),R=rng(16),H=.62;F.stem([[0,0,0],[.008,H*.4,.004],[.012,H*.75,.0],[.016,H,-.004]],.0042,.0014,[86,118,62],[120,110,140]);for(let k=0;k<9;k++){const a0=k*2.4,h=.05+.030*k,p=[cos(a0)*.075,h+.075,sin(a0)*.075];F.stem([[.004,h,.002],p],.0016,.0012,GS,GL);for(let i=0;i<8;i++)F.leaf(p,i/8*TAU+a0,.046-.002*k,.0062,.42,[76,128,66]);}
   for(let j=0;j<19;j++){const u=j/18,y=mix(H*.42,H*.985,u),r=mix(.021,.004,u*u),n=j>15?3:6,ox=mix(.0095,.016,u);for(let i=0;i<n;i++){const a=i/n*TAU+j*.55+R()*.2,up=mix(.002,.012,u),c=u>.86?[150,176,120]:R()<.18?[240,228,250]:[mix(120,154,R()),mix(78,104,R()),mix(200,232,R())],w=mix(.0085,.003,u),P=(d,s,h)=>[ox+cos(a)*(.002+d*r)-sin(a)*s*w,y+up+h,sin(a)*(.002+d*r)+cos(a)*s*w],lo=c.map(v=>v*.72);
     F.tri(P(.1,0,0),P(.95,-.75,.002),P(1.05,.0,.011),lo,c,c,0);F.tri(P(.1,0,0),P(1.05,.0,.011),P(.95,.75,.002),lo,c,c,0);F.tri(P(.2,0,-.002),P(.85,.6,-.004),P(.85,-.6,-.004),lo,c,c,0);F.tri(P(.95,-.75,.002),P(.85,-.0,-.006),P(1.05,.0,.011),lo,lo,c,0);}}return[F.v,H];},
  // white clover: a cushion of three-parted leaves with their pale mark, one or two heads
  ()=>{const F=flower(),R=rng(17),H=.13;for(let i=0;i<15;i++){const a=i*2.39996,r=.012+.105*Math.sqrt((i+.5)/15),h=mix(.050,.098,R())*(1-.25*r/.12),o=[cos(a)*r,h,sin(a)*r],a1=R()*TAU,ti=(R()-.5)*.5;F.stem([[o[0]*.35,0,o[2]*.35],[o[0]*.8,h*.6,o[2]*.8],o],.0011,.0009,GS,GL);
    for(let k=0;k<3;k++){const b=a1+k*TAU/3,l=mix(.013,.021,R()),q=mix(.8,1.1,R());F.sheet((u,s)=>{const w=l*.56*Math.pow(clamp(sin(PI*Math.pow(clamp(u*.90+.06,0,1),1.25)),0,1),.6)*s,e=l*u*(1-.10*(1-abs(s))*u);return[o[0]+cos(b)*e-sin(b)*w,h+l*(.30*u-.10*u*u)+abs(s)*l*.10+ti*cos(b)*e,o[2]+sin(b)*e+cos(b)*w];},4,2,u=>u>.40&&u<.70?[132*q,168*q,112*q]:[62*q,116*q,50*q],1);}}
   for(const[x,z,h]of[[.03,.02,.115],[-.045,-.03,.13]]){F.stem([[x*.4,0,z*.4],[x,h,z]],.0013,.0010,GS,GL);const Q=F.frame([x,h,z],.2,x*40);for(let i=0;i<40;i++){const e=(i+.5)/40*1.8,a=i*2.39996,s=sin(min(e,PI*.64)),c=cos(min(e,PI*.64)),A=(k,d)=>Q(a+k,s*d,.002+c*d);F.tri(A(-.20,.0045),A(.20,.0045),A(0,.0108),[214,206,196],[214,206,196],e>1.5?[206,176,160]:[250,246,238],0);}}return[F.v,H];},
  // dandelion: toothed leaves flat on the ground, a flower, a clock of seeds
  ()=>{const F=flower(),R=rng(18),H=.24;for(let i=0;i<9;i++){const a=i*2.39996+R()*.4,l=mix(.085,.14,R()),cu=mix(.25,.55,R());F.sheet((u,s)=>{const tooth=.55+.45*Math.abs(((u*4.2)%1)-.0),w=l*.15*Math.pow(clamp(sin(PI*clamp(u*.78+.10,0,1)),0,1),.8)*tooth*s,r=l*u;return[cos(a)*r-sin(a)*w,.006+cu*l*sin(u*2.4)*.55+abs(s)*l*.02,sin(a)*r+cos(a)*w];},12,2,u=>u<.12?[128,96,84]:[70+18*u,120+14*u,48],1);}
   {const o=[.030,.135,.012];F.stem([[.004,0,0],[.014,.07,.006],o],.0021,.0017,[150,140,100],[134,150,88]);const Q=F.frame(o,.35,.4);for(let i=0;i<74;i++){const a=i*2.39996,t=Math.sqrt(i/74),l=mix(.006,.0185,t);F.tri(Q(a-.10,l*.25,.004),Q(a+.10,l*.25,.004),Q(a,l,.009-.006*t*t),[232,160,10],[232,160,10],[255,214,26],0);F.tri(Q(a+.10,l*.25,.004),Q(a+.07,l*.96,.009-.006*t*t),Q(a-.05,l,.009-.006*t*t),[240,176,12],[255,220,40],[255,214,26],0);}F.dome((q,r,h)=>Q(q,r,-h+.003),.0065,.012,[84,120,56],[70,104,48],1);}
   {const o=[-.028,H-.018,-.018];F.stem([[-.004,0,0],[-.016,.12,-.008],o],.0019,.0015,[150,132,100],[140,150,100]);F.dome((q,r,h)=>V.add(o,[cos(q)*r,h,sin(q)*r]),.0042,.0038,[150,128,96],[176,156,120],2);for(let i=0;i<120;i++){const y=1-(i+.5)/120*1.86,r=Math.sqrt(max(0,1-y*y)),a=i*2.39996,d=[cos(a)*r,y,sin(a)*r],x=V.norm(V.cross(d,[.2,.3,.9])),z=V.cross(d,x),P=(k,h)=>V.add(o,V.add(V.mul(d,h),V.mul(x,k)));F.tri(P(-.0003,.004),P(.0003,.004),P(0,.0150),[190,176,150],[190,176,150],[226,222,210],1);
      for(let k=0;k<4;k++){const b=k/4*PI+i,e=V.add(V.mul(x,cos(b)*.0052),V.mul(z,sin(b)*.0052)),m=V.add(o,V.mul(d,.0168)),w=V.mul(d,.00042);F.tri(V.sub(V.sub(m,e),w),V.add(V.sub(m,e),w),V.add(m,e),[246,246,242],[246,246,242],[246,246,242],0);}}}return[F.v,H];},
  // plantain: broad ribbed leaves, spikes on bare stalks
  ()=>{const F=flower(),R=rng(19),H=.22;for(let i=0;i<8;i++){const a=i*2.39996+R()*.3,l=mix(.075,.125,R()),up=mix(.35,.9,R());F.sheet((u,s)=>{const w=l*.27*Math.pow(clamp(sin(PI*Math.pow(clamp(u*1.0+.02,0,1),1.5)),0,1),.7)*s+.0022*s,r=l*u;return[cos(a)*r-sin(a)*w,.004+up*l*sin(u*1.9)*.62-.18*l*u*u+.0016*cos(s*12)+abs(s)*l*.03,sin(a)*r+cos(a)*w];},7,6,u=>[74+26*u,118+20*u,52],1);}
   for(const[x,z,h]of[[.02,.012,.22],[-.024,.006,.18],[.004,-.028,.20]]){F.stem([[x*.2,0,z*.2],[x*.7,h*.6,z*.7],[x,h*.80,z]],.0012,.0010,[120,132,72],[132,140,84]);F.stem([[x,h*.78,z],[x*1.03,h*.88,z*1.03],[x*1.07,h,z*1.07]],.0032,.0016,[112,92,62],[150,136,96]);}return[F.v,H];}];
 const VSW=`uniform vec3 uEye;uniform float uT;uniform vec3 uSun;`;
 // how everything leans in the wind: d the whole lean (metres at the top of 1 m), in the breeze and in the rings
 const G_LEAN=`vec2 lean(vec2 g,float ph){vec2 w=wind(g)*1.5+normalize(g+1e-3)*band(g)*1.4+vec2(.83,.55)*breeze(g,uT)*.36;return w+.05*vec2(sin(uT*1.9+ph*31.),cos(uT*1.5+ph*23.));}
`;
 GUST.head(VSW+G_TWIND+G_LEAN);
 const VS_G=`#version 300 es
precision highp float;precision highp sampler2DShadow;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;layout(location=3)in vec2 iR;uniform mat4 uVP;out vec3 vP,vN,vL;out vec3 vC;out vec2 vK;
`+VSW+`uniform vec3 uHer;uniform float uFade;/* where far grass has shrunk to nothing, 0: nowhere */`+G_TWIND+G_GSH+G_LEAN+`void main(){float t=aB.y,H=iP.w*(uFade>0.?smoothstep(uFade,uFade*.66,distance(iP.xyz,uEye)):1.),a=iQ.x;vec2 dir=vec2(cos(a),sin(a)),side=vec2(-dir.y,dir.x);
 vec2 L=dir*(.20+1.05*iQ.y*iQ.y)+lean(iP.xz,iQ.y)*(.55+1.2*min(H,.6));float l=length(L),bl=min(l,1.55);L*=bl/max(l,1e-4);
 // the blade is an arc: it leans more and more towards its tip
 float th=bl*t*1.05,s=t*H;vec2 h=L/max(bl,1e-4)*(1.-cos(th))/max(bl*1.05,.05)*H;float y=sin(th)/max(bl*1.05,.05)*H;
 vec3 p=vec3(iP.x+h.x,iP.y+y,iP.z+h.y);float ds=length(uEye-p),w=max(iR.x*(.75+.5*iQ.z),ds*.00052)*(iQ.w>2.5?(t>.80?1.9*sin(3.1416*clamp((t-.78)/.23,0.,1.))+.25:.30):pow(max(1.-t,0.),.55)*(.62+.38*smoothstep(0.,.25,t)));
 // Broad strokes at the base taper to a fine point. Vary the width by
 // plant so the same silhouette moves through the gust with the blade.
 w*=mix(1.54+.65*iQ.y,1.08,smoothstep(6.,25.,ds));
 p.xz+=side*aB.x*w;vec3 T_=normalize(vec3(L.x*sin(th),cos(th)*max(bl,.2),L.y*sin(th))),sd=vec3(side.x,0.,side.y);vN=normalize(cross(sd,T_)+sd*aB.x*.55);
 vP=p;vC=vec3(iQ.z,iQ.w,band(iP.xz));vK=vec2(t,iR.y);float hs=herShade(p.xz,uHer,uSun)*smoothstep(.9,.1,0.);vL=vec3(gsh(p,.05,.05)*(1.-.75*hs)*(1.-.45*wake(iP.xz)),hs,0.);gl_Position=uVP*vec4(p,1.);}`;
 const FS_G=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_MAG+`in vec3 vP,vN,vL,vC;in vec2 vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 v=normalize(vP-uEye),n=normalize(vN);if(dot(n,v)>0.)n=-n;float t=vK.x,k=vC.y;
 // deep blue-green in the shade, yellow green in the sun, as the trees of the valley
 vec3 a=mix(D(54.,104.,38.),D(150.,176.,58.),vC.x);a=mix(a,D(104.,150.,84.),smoothstep(.75,1.,fract(vC.x*7.3))*.5);a*=mix(.55,1.18,smoothstep(0.,.9,t));
 if(k>.5&&k<1.5)a=mix(D(150.,132.,70.),D(214.,190.,116.),t)*.9;if(k>1.5&&k<2.5)a=mix(a,D(196.,176.,92.),smoothstep(.55,1.,t)*.8);if(k>2.5)a=t>.78?mix(D(176.,142.,96.),D(214.,184.,128.),fract(vC.x*9.)):mix(D(96.,124.,54.),D(178.,166.,92.),t);
 float ao=mix(.10,1.,smoothstep(.0,.75,t+vK.y*.55)),nl=dot(n,uSun),mu=max(dot(v,uSun),0.),sh=vL.x*mix(.35,1.,smoothstep(.0,.6,t+vK.y*.4));if(uLvW.w>0.)sh*=clsun(vP);
 vec3 c=a*(SUNL*(.34+.66*abs(nl))*.98*sh+SKYL*vec3(.62,.86,.92)*(.42+.40*n.y+.25*t)*ao);
 // sun through the blade, and its gloss
 c+=a*vec3(1.35,1.55,.35)*sh*pow(max(-dot(n,uSun)*.5+.5,0.),2.)*(.35+1.1*pow(mu,3.))*smoothstep(.15,.9,t);vec3 h=normalize(uSun-v);c+=vec3(.95,.98,.85)*pow(max(dot(n,h),0.),26.)*.20*sh*t;
 // Gather the tips into uneven strokes of ochre. The seed stays with
 // the plant and the change in light follows the sun, even in the wind.
 float seed=fract(vC.x*21.77+vK.y*4.2),tuft=smoothstep(.56,.66,n2(vP.xz*vec2(1.2,2.1)+.37));
 float tip=smoothstep(.58+.20*seed,.71+.20*seed,t)*smoothstep(.55,.82,seed+tuft*.32);
 c*=mix(vec3(.73,.89,.98),vec3(1.12,1.04,.90),smoothstep(.32,.52,sh*.6+t*.4));
 c=mix(c,D(223.,193.,87.)*(.15+.88*sh),tip*.70*(1.-smoothstep(10.,30.,length(vP-uEye))));
 c=mix(c,D(232.,238.,200.)*(.55+.45*sh),vC.z*t*.55);c+=magicOn(vP,.30*(.15+.85*t))+vec3(1.,.70,.30)*uMagic*vC.z*t*.22;
 oC=vec4(haze(c,vP),1.);oV=vec4(velOf(vP,vec3(0.)),length(vP-uEye),1.);}`;
 const VS_F=`#version 300 es
precision highp float;precision highp sampler2DShadow;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;uniform mat4 uVP;out vec3 vP,vN;out vec4 vC;out vec2 vL;
`+VSW+`uniform vec3 uHer;uniform float uTop;`+G_TWIND+G_GSH+G_LEAN+`void main(){float c=cos(iQ.x),s=sin(iQ.x);vec3 p=aP*iP.w;p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);vec3 n=vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s);
 float H=uTop*iP.w,t=clamp(aP.y/uTop,0.,1.1);vec2 L=vec2(cos(iQ.z*40.),sin(iQ.z*40.))*.16*iQ.y+lean(iP.xz,iQ.z)*(.5+.7*H);float l=length(L),b=min(l,1.);L*=b/max(l,1e-4);
 float f=t*t*(1.5-.5*t);p.xz+=L*H*f*.75;p.y-=b*b*H*f*.36;n=normalize(n+vec3(L.x,0.,L.y)*t*.8-vec3(0.,dot(n.xz,L)*t*.8,0.));
 p+=iP.xyz;vP=p;vN=n;vC=aC;vL=vec2(gsh(p,.05,.05)*(1.-.75*herShade(p.xz,uHer,uSun)),iQ.w);gl_Position=uVP*vec4(p,1.);}`;
 // the same with a size that goes with the distance (uFade), for the flowers along the lane; VS_F itself stays word for word, 38z_night.js changes it for the night
 const VS_FD=VS_F.replace('uniform float uTop;','uniform float uTop,uFade;').replace('vec3 p=aP*iP.w;','float k_=iP.w*(uFade>0.?smoothstep(uFade,uFade*.66,distance(iP.xyz,uEye))*mix(.38,1.,smoothstep(3.,15.,distance(iP.xyz,uEye))):1.);/* right under the eye the rushing flowers stay small: no hard streaks */vec3 p=aP*k_;').replace('float H=uTop*iP.w,','float H=uTop*k_,');
 const FS_F=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_MAG+`in vec3 vP,vN;in vec4 vC;in vec2 vL;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 v=normalize(vP-uEye),n=normalize(vN);if(dot(n,v)>0.)n=-n;vec3 q=vC.rgb*255.;vec3 a=D(q.r,q.g,q.b)*(.86+.28*vL.y);float nl=dot(n,uSun),mu=max(dot(v,uSun),0.),y=smoothstep(0.,.16,vP.y),ls=vL.x;if(uLvW.w>0.)ls*=clsun(vP);
 vec3 c;if(vC.a<.5)c=a*(SUNL*(max(nl,0.)*.86+max(-nl,0.)*.62+.10)*ls+SKYL*(.62+.30*n.y))+a*vec3(1.,.8,.5)*pow(mu,4.)*.6*ls;
 else{c=a*(SUNL*(max(nl,0.)*.8+max(-nl,0.)*.55)*ls*mix(.4,1.,y)+SKYL*(.55+.35*n.y)*mix(.35,1.,y));if(vC.a<1.5)c+=vec3(.9,.95,.8)*pow(max(dot(n,normalize(uSun-v)),0.),24.)*.16*ls;}
 if(vC.a<.5){
  float petal=smoothstep(.15,.36,abs(nl))*.62+.38*smoothstep(.64,.78,abs(nl));
  c=mix(c,a*(SKYL*.56+SUNL*(.37+.65*petal)*ls),.55);
  c=max(vec3(0.),mix(vec3(dot(c,vec3(.25,.60,.15))),c,1.08));
 }
 c+=magicOn(vP,.22);oC=vec4(haze(c,vP),1.);oV=vec4(velOf(vP,vec3(0.)),length(vP-uEye),1.);}`;
 // leaves: every spray stands as it grew and turns only a little about its own twig towards the eye (or the sun, for the shade)
 const VS_L=`#version 300 es
precision highp float;precision highp sampler2DShadow;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iD;layout(location=3)in vec4 iN;layout(location=4)in float iS;uniform mat4 uVP;uniform float uSunEye,uHy;/* sway of trees that stand lower than the farm */out vec3 vP,vN,vX,vA,vV;out vec2 vQ;out vec4 vK;
`+VSW+G_TWIND+G_GSH+`void main(){vec3 c=iP.xyz;float hy=max(clamp(c.y*.22,0.,1.),uHy),ph=iN.w*37.+c.x;vec2 w=vec2(.83,.55)*(breeze(c.xz*.35,uT-.35)*.16-.03)+wind(c.xz)*.42+normalize(c.xz)*band(c.xz*.92)*.26;
 c.xz+=w*hy+.020*vec2(sin(uT*2.3+ph),cos(uT*1.9+ph*1.3))*hy;c.y+=.012*sin(uT*2.9+ph*1.7)*hy;
 vec3 v=uSunEye>.5?uSun:normalize(uEye-c),d=normalize(iD.xyz+vec3(w.x,0.,w.y)*.5+.10*vec3(sin(uT*3.1+ph),cos(uT*2.6+ph),sin(uT*2.2+ph*2.)));
 vX=normalize(cross(d,v)+vec3(1e-4,0.,0.));vA=d;vV=v;vec3 a=d-v*dot(d,v);float la=length(a);a=la>.05?a/la:normalize(cross(v,vX));float l=iP.w,g=mix(.62,1.,la);vec2 o=aB*.5+.5;
 vec3 p=c+vX*(o.x-.5)*1.30*l+a*(o.y*1.94-.62)*l*g+v*l*.12;vA=a;float cell=floor(iD.w);vQ=vec2((cell+o.x*.976+.012)/8.,mix(.008,.992,o.y));vP=p;vN=normalize(iN.xyz);
 // light on the middle of the spray: soft, so that a crown has lit heads and dark hollows
 vK=vec4(uSunEye>.5?1.:.55*gsh(c+vN*.18,.22,.42)+.45*gsh(p,.10,.16),fract(iD.w),iN.w,iS);gl_Position=uVP*vec4(p,1.);}`;
 // the sheet (38ib_leaves.js): turn of the leaf (2), how light it is, cover
 const FS_L=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_GSH+`uniform sampler2D uTu;uniform vec3 uTc[4];in vec3 vP,vN,vX,vA,vV;in vec2 vQ;in vec4 vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec4 s=texture(uTu,vQ,-.7);float al=clamp((s.a-.46)/max(fwidth(s.a),.12)+.5,0.,1.);if(al<.06)discard;s.rgb/=max(s.a,.06);float ds=length(uEye-vP),far=smoothstep(8.,26.,ds);
 vec3 v=normalize(vV);vec2 t=(s.rg*2.-1.)*mix(1.12,.80,far);vec3 lf=normalize(vX*t.x+vA*t.y+v*sqrt(max(1.-dot(t,t),.08))),n=normalize(lf+vN*mix(.45,.80,far));float ao=vK.y,tw=step(s.b,.20),bl=step(6.5,floor(vQ.x*8.))*step(.92,s.b);
 float sh=mix(vK.x,gsh(vP+vN*.05+v*.02,.045,.07),.60*(1.-far));if(uLvW.w>0.)sh*=clsun(vP);float nl=dot(n,uSun),nc=dot(vN,uSun);
 /* beyond the shadow map (it reaches round the farm only) a crown shades itself by its shape, or it would glow yellow green in full sun */{vec2 m_=abs((uGM*vec4(vP,1.)).xy);float out_=smoothstep(.88,1.02,max(m_.x,m_.y));sh*=mix(1.,mix(.22,.95,smoothstep(-.10,.75,nc+.5*(ao-.6)+.5*(vK.z-.5))),out_);}
 float mu=max(dot(-v,uSun),0.),tn=vK.z;
 // lit side: cool deep green, waxy; where the sun comes through: warm yellow green
 float q=s.b*s.b;vec3 a=mix(D(50.,96.,38.),D(106.,140.,46.),tn)*(.34+1.08*q),tr=mix(D(124.,172.,30.),D(196.,206.,56.),tn)*(.40+.90*q);
 float df=max(nl,0.)*smoothstep(-.35,.25,nc),th=max(-nl,0.)*.75+.25*smoothstep(.2,-.6,nl),dp=mix(.34,1.,smoothstep(.04,.50,ao));
 vec3 sky=SKYL*(.55+.60*n.y*(1.-.4*far))*mix(.17,1.18,ao*ao*.4+ao*.6)*vec3(.92,1.,.98),bn=vec3(.20,.30,.08)*(.62-.45*n.y)*mix(.45,1.,ao);
 vec3 c=a*(SUNL*1.16*df*sh*dp+sky*1.10+bn)+tr*SUNL*(th*(.62+1.10*pow(mu,3.))*mix(.13,1.,sh)*dp*.80+.050*ao+.022);
 float fr=pow(1.-max(dot(n,v),0.),5.);vec3 hv=normalize(v+uSun);c+=(SKYL*.9*(.045+.35*fr)*max(n.y*.5+.5,0.)*ao+vec3(1.9,1.8,1.55)*pow(max(dot(n,hv),0.),26.)*.10*sh*dp)*(1.-.6*far);
 // Shadow masses hold entire sprays together, with a few opaque touches
 // of sun along the crown. vQ is attached to the leaves as they turn.
 float canopy=sh*(.55+.45*max(nc,0.))*.78+s.b*.22;
 float glint=smoothstep(.63,.73,canopy+.14*(vK.z-.5));
 c*=mix(vec3(.66,.86,1.11),vec3(1.18,1.06,.94),smoothstep(.29,.40,canopy));
 c=mix(c,D(216.,212.,111.)*(.65+.35*q),glint*.66);
 if(tw>.5)c=D(92.,78.,58.)*(SUNL*max(nl,0.)*sh*.8+sky);if(bl>.5)c=D(238.,232.,220.)*(SUNL*(.35+.65*max(nl,0.))*sh+sky*1.1);
 c*=mix(1.,vK.w,.7);oC=vec4(haze(c,vP),al);oV=vec4(velOf(vP,vec3(0.)),length(vP-uEye),1.);}`;
 const VS_W=`#version 300 es
precision highp float;precision highp sampler2DShadow;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;uniform mat4 uVP;uniform float uHy;out vec3 vP,vN;out vec2 vU;out float vL;
`+VSW+G_TWIND+G_GSH+`void main(){vec3 p=aP;float sw=length(aN)-1.;/* thin boughs go with their leaves */if(sw>.01){float hy=max(clamp(p.y*.22,0.,1.),uHy);vec2 w=vec2(.83,.55)*(breeze(p.xz*.35,uT-.35)*.16-.03)+wind(p.xz)*.42+normalize(p.xz)*band(p.xz*.92)*.26;p.xz+=w*hy*sw;}vP=p;vN=normalize(aN);vU=aU;vL=1.;gl_Position=uVP*vec4(p,1.);}`;
 const FS_W=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_GSH+`in vec3 vP,vN;in vec2 vU;in float vL;`+WOODS.G+`layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// vU: along the trunk (metres), round it (0-1) + 2 x how many metres round
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);float ds=length(uEye-vP),rd=floor(vU.y*.5+.001),ar=vU.y-2.*rd;vec2 st=vec2(ar*max(rd,1.),vU.x*.5)+.37*rd;vec4 A=texture(uBkA,st),B=texture(uBkB,st);float thin=step(rd,.5);
 n=bump(n,st,(B.xy-.5)/.40,vec2(mix(.95,.35,thin)*smoothstep(40.,8.,ds)));vec3 a=A.rgb*255.*mix(.92,1.10,n2(vP.xz*2.+vP.y*.7));a=mix(a,vec3(112.,98.,82.)*(.7+.5*A.a),thin*.6);
 float no=max(-dot(n,normalize(vec3(uSun.x,0.,uSun.z))),0.),ft=smoothstep(1.3,.0,vP.y),ms=smoothstep(.48,.80,B.w*.70+.24*no+.34*ft+.10*n.y)*(1.-thin*.6);a=mix(a,mix(vec3(58.,76.,32.),vec3(116.,132.,58.),A.a*.5+.5*n2(vP.xz*37.+vP.y*29.)),ms*.85);
 float sh=gsh(vP+n*.05,.05,.08),nl=max(dot(n,uSun),0.),ao=B.z;vec3 c=D(a.r,a.g,a.b)*(SUNL*nl*sh*1.1+SKYL*(.72+.28*n.y)*mix(.35,1.,ao)*mix(.55,1.,smoothstep(0.,.5,vP.y))+vec3(.24,.27,.12)*(.62-.4*n.y)*mix(.4,1.,ao));oC=vec4(haze(c,vP),1.);oV=vec4(velOf(vP,vec3(0.)),ds,1.);}`;
 const init=()=>{if(S)return S;WOODS.init();S={};const q=[-1,-1,1,-1,-1,1,1,1],ix=[0,1,2,2,1,3];
  // where the eye and she pass: nothing grows there
  const way=[];for(let a=0;a<=44;a++){const c=TAKEOFF.cam(7705+a).pos,p=TAKEOFF.pos(7705+a);way.push([c[0],c[2]],[p[0],p[2]]);}const free=(x,z,r)=>!way.some(w=>Math.hypot(w[0]-x,w[1]-z)<r)&&Math.abs(x-px(z))>r*.75;
  S.free=free;
  {const G_=grow(rng(4242)),R=rng(4343),T=[];const put=(x,z,h,w)=>{if(!free(x,z,w*1.02+1.0)||T.some(t=>Math.hypot(t[0]-x,t[1]-z)<(t[2]+w)*.62))return;T.push([x,z,w]);const d=Math.hypot(x,z-2.3);oak(G_,x,z,h,w,d<11?1.5:d<18?1.05:d<30?.62:.34);};
   for(const t of TREES)put(...t);for(let k=0;k<400&&T.length<44;k++){const z=-60+66*R(),s=R()<.5?-1:1,x=s*(9+26*Math.pow(R(),.8));if(Math.hypot(x+4.9,z+9.6)<4.2||Math.hypot(x-3.9,z+41)<6.5||(z>-14&&x>0&&x<14&&R()<.7))continue;const h=5+4.5*R();put(x,z,h,h*mix(.30,.42,R()));}
   for(const b of BUSHES)if(free(b[0],b[1],b[3]+.6))bush(G_,...b,Math.hypot(b[0],b[1]-2.3)<9?1.3:.8);
   if(typeof FARM!=='undefined')FARM.ivy(G_);
   S.trees=T;S.leaves=new Mesh(q,[2],ix,G_.L,[4,4,4,1]);S.Lv=G_.L;S.wood=new Mesh(G_.W_,[3,3,2],G_.wi);{const d0=S.wood.draw;S.wood.draw=function(){WOODS.bind();d0.call(this);};}S.nLeaf=G_.L.length/13;}
  // grass: thick close to the eye, thinner and broader further out
  {const R=rng(7501),I=[],E0=[.3,2.4],dens=r=>r<4?2300:r<9?mix(2300,1050,(r-4)/5):r<20?mix(1050,230,(r-9)/11):mix(230,34,min(1,(r-20)/34));
   let r=0;while(r<54){const dr=r<9?.25:r<20?.5:1.2,ha=r<1.5?PI:1.34,n=Math.round(dens(r)*ha*((r+dr)**2-r*r));for(let i=0;i<n;i++){const rr=Math.sqrt(r*r+R()*((r+dr)**2-r*r)),a=(R()*2-1)*ha,x=E0[0]+sin(a)*rr,z=E0[1]-cos(a)*rr,pd=Math.abs(x-px(z)),edge=PATHMAP.edge0(x,z),fk=PATHMAP.fork(x,z),mid=pd<.20&&noise3(x*3.1,8.,z*2.1)>.60&&R()<.75;
     if(edge<.0&&!mid)continue;if(edge<.10&&!mid&&R()>.62)continue;
     const cl=noise3(x*.55,3.3,z*.55)*.65+noise3(x*2.1,5.1,z*2.1)*.35,verge=mid?.12:sstep(-.10,.62,edge),ne=S.trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<.8)?1.25:1,fn=Math.min(Math.abs(pd-1.75),Math.abs(pd-1.9)),un=1+.75*Math.exp(-((fn/.16)**2)),u=R();
     let h=(.045+.20*Math.pow(cl,1.3)+.13*u*u)*mix(.36,1,verge)*un*ne;h=max(h,.035+.045*u);const pat=noise3(x*.16+4,2.2,z*.16),kd=R(),kind=kd<.055?1:kd<.13?2:(kd<.142&&verge>.6)?3:0;if(kind===3)h=.30+.30*R();
     h*=mix(.36,1,sstep(-.10,.62,fk));const row=[x,TAKEOFF.ground(x,z)+PATHMAP.y(x,z)-.004,z,h,edge<.16&&!mid&&R()<.6?(x>px(z)?PI:0)+(R()-.5)*1.7:R()*TAU,edge<.16?.35+.65*R():R(),clamp((pat-.25)*1.25+(R()-.5)*.42,0,1),kind,mix(.0022,.0034,R())*Math.sqrt(2300/dens(rr)),R()];if(fk>.02+.08*hash1(x*13.1+z*7.7))I.push(...row);}r+=dr;}
   const v=[],ii=[],N=5;for(let i=0;i<=N;i++)v.push(-1,i/N,1,i/N);for(let i=0;i<N;i++){const b=i*2;ii.push(b,b+1,b+2,b+2,b+1,b+3);}S.grass=plots(v,[2],ii,I,[4,4,2]);S.nGrass=I.length/10;}
  // flowers in drifts, each kind where it likes to grow
  {const R=rng(8811),L=KINDS.map(()=>[]),add=(k,x,z,s)=>{if(PATHMAP.edge0(x,z)<.05)return;const q=[x,TAKEOFF.ground(x,z)+PATHMAP.y(x,z)-.01,z,s,R()*TAU,R(),R(),R()];if(PATHMAP.fork(x,z)>.10)L[k].push(...q);};
   for(let i=0;i<19000;i++){const rr=26*Math.pow(R(),.75),a=(R()*2-1)*1.3,x=.3+sin(a)*rr,z=2.4-cos(a)*rr,k=[0,0,1,2,3,3,4,4][floor(R()*8)],n=noise3(x*.42+k*17,k*3.1,z*.42);if(n<[.58,.64,.62,.55,.52,1][k]||R()>.62)continue;add(k,x,z,mix(.78,1.25,R())*(rr>9?1.15:1));}
   for(let i=0;i<40;i++){const s=R()<.5?-1:1,z=1.2-19*R(),x=px(z)+s*(s>0?1.98:2.12)+(R()-.2)*.5*s;if(!free(x,z,.5))continue;const n=3+floor(R()*5);for(let j=0;j<n;j++)add(5,x+(R()-.5)*.5,z+(R()-.5)*.5,mix(.75,1.15,R()));}
   const low_=(k,x,z,s)=>{if(wetAt(x,z)>-.012||!free(x,z,.12)&&PATHMAP.edge(x,z)>0)return;const q=[x,TAKEOFF.ground(x,z)+PATHMAP.y(x,z)-.006,z,s,R()*TAU,R(),R(),R()];if(PATHMAP.fork(x,z)>0)L[k].push(...q);},wetAt=PATHMAP.wet;
   for(let i=0;i<5200;i++){const z=2.2-15*Math.pow(R(),1.35),x=px(z)+(R()*2-1)*1.75,e=PATHMAP.edge(x,z),n=noise3(x*.9+3,4.4,z*.9);if(e<-.10&&!(Math.abs(x-px(z))<.17&&n>.56&&R()<.5))continue;if(n>.50&&R()<.5*sstep(.9,.0,e))low_(6,x,z,mix(.65,1.15,R())*(e<0?.7:1));}
   for(let i=0;i<420;i++){const z=2.0-15*Math.pow(R(),1.3),s=R()<.5?-1:1,x=px(z)+s*(.70+.75*R()*R()),e=PATHMAP.edge(x,z);if(e<-.04)continue;low_(R()<.45?7:8,x,z,mix(.75,1.25,R()));}
   S.fl=KINDS.map((K,k)=>{const[v,H]=K();return{m:plots(v,[3,3,4],null,L[k],[4,4]),H,n:L[k].length/8};});}
  S.p={g:new Prog('gblade',FS_G(),GUST.vs(VS_G)),f:new Prog('gflower',FS_F(),GUST.vs(VS_FD)),l:new Prog('gleaf',FS_L(),VS_L),w:new Prog('gwood',FS_W(),VS_W),
   ld:new Prog('gleafd','uniform sampler2D uTu;in vec2 vQ;void main(){if(texture(uTu,vQ,-.5).a<.5)discard;}',VS_L.replace('uSunEye>.5?1.:.55*gsh(c+vN*.18,.22,.42)+.45*gsh(p,.10,.16)','1.')),wd:new Prog('gwoodd','void main(){}','#version 300 es\nlayout(location=0)in vec3 aP;uniform mat4 uVP;void main(){gl_Position=uVP*vec4(aP,1.);}')};
  // the shadow map
  {const s=4096,tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,s,s);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
   const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tx,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);S.sm={tx,fb,s};}
  S.tu=LEAFS.sheet();S.M=sunM(TAKEOFF.light(0).uSun);return S;};
 // trees by hand: [x, z, height, half width of the crown]; then bushes [x, z, height, half width]
 const TREES=[[-7.4,-3.4,7.6,2.7],[-9.6,1.2,8.2,2.9],[-6.9,-15.6,8.6,3.0],[-10.6,-9.2,9.4,3.3],[7.6,-13.2,7.8,2.9],[9.4,-5.2,7.2,2.6],[10.8,1.0,8.4,3.0],[6.6,-21.5,8.8,3.1],[-6.2,-24.5,8.4,3.0],[-13.2,-17.,9.8,3.5],[13.4,-17.5,9.0,3.2],[7.2,-30.5,8.6,3.0],[-7.4,-34.,8.8,3.1],[8.6,-51.,8.,3.],[-8.2,-46.,8.6,3.1]];
 const BUSHES=[[-4.7,-2.7,1.0,.95],[-5.5,-4.3,1.25,1.1],[-4.2,-6.6,.9,.8],[-6.2,-7.4,1.3,1.1],[4.6,-7.4,.95,.9],[5.6,-4.4,1.1,1.0],[4.9,-10.6,1.2,1.1],[5.0,-1.6,.9,.85],[-3.9,-13.4,1.1,1.0],[-4.3,-17.6,1.2,1.1],[4.4,-15.8,1.2,1.1],[4.4,-20.4,1.1,1.0],[-5.2,.4,1.0,.95],[6.4,.6,1.2,1.1]];
 const near=f=>f<7760;
 // ---- the verges of the lane she rides along after the blast: the same blades, and small flowers with few triangles. at(off, s, r): a place [x,y,z] in the world for off metres beside the lane at the share s of its length, or null
 const low=(petals,r,up,H,c0,c1,heart)=>{const F=flower(),o=[.02,H,.01];F.stem([[0,0,0],[.006,H*.5,.0],o],.0034,.0026,GS,GL);const Q=F.frame(o,.35,.6);for(let i=0;i<petals;i++){const a=i/petals*TAU,w=.86*PI/petals,h=up*r;F.tri(Q(a,r*.12,.002),Q(a-w,r*.86,h),Q(a,r,h*1.05),c0,c1,c1,0);F.tri(Q(a,r*.12,.002),Q(a,r,h*1.05),Q(a+w,r*.86,h),c0,c1,c1,0);}for(let i=0;i<5;i++){const a=i/5*TAU,b=(i+1)/5*TAU;F.tri(Q(0,0,.007),Q(a,r*.26,.004),Q(b,r*.26,.004),heart,heart,heart,2);}return[F.v,H];};
 const LOW=()=>[low(9,.021,.10,.34,[236,232,206],[252,250,244],[250,190,36]),low(5,.035,.45,.44,[150,24,22],[240,58,32],[44,26,44]),low(8,.026,.40,.40,[84,70,196],[64,98,236],[110,56,166]),low(5,.017,.55,.33,[226,170,14],[255,214,30],[222,190,40]),low(7,.018,.80,.26,[236,190,212],[212,92,152],[226,150,190])];
 // long strips are kept in squares of 24 m: only those the eye can see are drawn
 const parts=(I,n,make,c=24)=>{const Q=new Map();for(let i=0;i<I.length;i+=n){const k=floor(I[i]/c)+'|'+floor(I[i+2]/c);let q=Q.get(k);if(!q)Q.set(k,q=[]);for(let j=0;j<n;j++)q.push(I[i+j]);}
  return[...Q.values()].map(q=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<q.length;i+=n)for(let j=0;j<3;j++){a[j]=min(a[j],q[i+j]);b[j]=max(b[j],q[i+j]);}return{m:make(q),c:V.mul(V.add(a,b),.5),r:V.len(V.sub(b,a))*.5+1};});};
 const seen=(q,U,far)=>{const m=U.uVP,d=V.len(V.sub(q.c,U.uEye))-q.r;if(far&&d>far)return false;const at=i=>m[i]*q.c[0]+m[i+4]*q.c[1]+m[i+8]*q.c[2]+m[i+12],w=at(3)+q.r;return w>0&&abs(at(0))<w+q.r*Math.hypot(m[0],m[4],m[8])&&abs(at(1))<w+q.r*Math.hypot(m[1],m[5],m[9]);};
 // what stands in the ground, in squares of 4 m: of what lies outside the picture not even the corners are worked out, and the nearest squares come first, so that they hide the rest before it is coloured. The picture is the same
 const plots=(v,s,ii,I,is)=>{const Q=I.length?parts(I,is.reduce((a,b)=>a+b),q=>new Mesh(v,s,ii,q,is),4):[];return{Q,draw(U){const e=U.uEye,S_=[];for(const q of Q)if(seen(q,U))S_.push([Math.hypot(q.c[0]-e[0],q.c[1]-e[1],q.c[2]-e[2]),q]);S_.sort((a,b)=>a[0]-b[0]);GUST.blow(S_.map(q=>q[1]),U);for(const q of S_)q[1].m.draw();}};};
 // the leaves for the sun's eye d, those nearest to it first: only depths are kept there, so the order changes nothing but the time
 const sunward=(L,d)=>{const n=L.length/13,o=Array.from({length:n},(_,i)=>i),k=new Float32Array(n),B=new Float32Array(L.length);for(let i=0;i<n;i++)k[i]=L[i*13]*d[0]+L[i*13+1]*d[1]+L[i*13+2]*d[2];o.sort((a,b)=>k[b]-k[a]);for(let i=0;i<n;i++)for(let j=0;j<13;j++)B[i*13+j]=L[o[i]*13+j];return new Mesh([-1,-1,1,-1,-1,1,1,1],[2],[0,1,2,2,1,3],B,[4,4,4,1]);};
 function verge(at,nG,nF){const R=rng(9091),I=[],L=[[],[],[],[],[]];
  for(let k=0;k<nG;k++){const off=1.55+15*Math.pow(R(),2.1),q=at(off*(R()<.5?-1:1),R(),.4);if(!q)continue;const[x,y,z]=q,cl=noise3(x*.40,3.3,z*.40)*.6+noise3(x*1.7,5.1,z*1.7)*.4,u=R(),pat=noise3(x*.09+4,2.2,z*.09),kd=R(),kind=kd<.05?1:kd<.14?2:kd<.165&&off>2.4?3:0,un=1+.7*Math.exp(-(((off-3.3)/.30)**2));
   let h=(.07+.30*Math.pow(cl,1.3)+.16*u*u)*mix(.35,1,sstep(1.5,2.7,off))*un*(q[3]??1);if(kind===3)h=.38+.34*R();I.push(x,y-.01,z,h,R()*TAU,R(),clamp((pat-.25)*1.25+(R()-.5)*.42,0,1),kind,mix(.0058,.0095,R())*(1+.05*off),R());}
  for(let k=0;k<nF;k++){const off=1.9+12*Math.pow(R(),1.7),q=at(off*(R()<.5?-1:1),R(),.4);if(!q||q[3]<1)continue;const[x,y,z]=q,j=floor(R()*5);if(noise3(x*.16+j*17,j*3.1,z*.16)<[.54,.54,.56,.48,.50][j]||noise3(x*.05,9.1+j,z*.05)<.38)continue;for(let i=0,n=1+floor(R()*3);i<n;i++)L[j].push(x+(R()-.5)*.35,y-.02,z+(R()-.5)*.35,mix(.8,1.3,R()),R()*TAU,R(),R(),R());}
  const v=[],ii=[],N=3;for(let i=0;i<=N;i++)v.push(-1,i/N,1,i/N);for(let i=0;i<N;i++){const b=i*2;ii.push(b,b+1,b+2,b+2,b+1,b+3);}
  return{grass:parts(I,10,q=>new Mesh(v,[2],ii,q,[4,4,2])),n:I.length/10,fl:LOW().map(([m,H],k)=>({p:parts(L[k],8,q=>new Mesh(m,[3,3,4],null,q,[4,4])),H,n:L[k].length/8}))};}
 const drawVerge=(g,U)=>{const s=init(),u={...U,uGS:s.sm.tx,uGM:s.M};gl.disable(gl.CULL_FACE);s.p.g.use({...u,uFade:150});const near=(L,d)=>{const o=L.filter(q=>seen(q,U,d));GUST.blow(o,U);for(const q of o)q.m.draw();};near(g.grass,150);s.p.g.use({uFade:0});s.p.f.use({...u,uFade:210});for(const k of g.fl)if(k.n){s.p.f.set('uTop',k.H);near(k.p,210);}s.p.f.use({uFade:0});gl.bindVertexArray(null);};
 // trees and bushes elsewhere, with the leaves, bark and light of the glade: g is what grow() gave
 const trees=g=>({leaves:parts(g.L,13,q=>new Mesh([-1,-1,1,-1,-1,1,1,1],[2],[0,1,2,2,1,3],q,[4,4,4,1])),wood:new Mesh(g.W_,[3,3,2],g.wi),n:g.L.length/13});
 const drawTrees=(t,U)=>{const s=init(),u={...U,uGS:s.sm.tx,uGM:s.M,uTu:s.tu,uTc:TCOL,uSunEye:0};gl.disable(gl.CULL_FACE);s.p.w.use({...u,uHy:.8});WOODS.bind();t.wood.draw();s.p.w.use({uHy:0});gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);s.p.l.use({...u,uHy:.8});for(const q of t.leaves)if(seen(q,U))q.m.draw();s.p.l.use({uHy:0});gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true);gl.bindVertexArray(null);};
 return{src:{FS_G,VS_G,FS_F,VS_F,FS_L,VS_L,FS_W,VS_W},grow,oak,bush,KINDS,/* for the same glade by night (38z_night.js) */px,init,near,verge,drawVerge,trees,drawTrees,seen,parts,plots,sunward,get S(){return S;},sunM,
  get U(){const s=init();return{uGS:s.sm.tx,uGM:s.M};},
  shadow(f,U,extra){const s=init(),m=s.sm;gl.bindFramebuffer(gl.FRAMEBUFFER,m.fb);gl.viewport(0,0,m.s,m.s);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);const u={...U,uVP:s.M,uTu:s.tu,uSunEye:1};s.p.ld.use(u);const d=U.uSun.map(v=>v.toFixed(2)).join();((s.sunL||={})[d]||=sunward(s.Lv,U.uSun)).draw();s.p.wd.use(u);s.wood.draw();if(extra)extra(s.p.wd);gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null);},
  draw(f,U){const s=init(),u={...U,...this.U,uTu:s.tu,uTc:TCOL,uSunEye:0};gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
   s.p.w.use(u);s.wood.draw();gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);s.p.l.use(u);s.leaves.draw();gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true);
   s.p.g.use(u);s.grass.draw(U);s.p.f.use(u);for(const q of s.fl)if(q.n){s.p.f.set('uTop',q.H);q.m.draw(U);}gl.bindVertexArray(null);}};})();
