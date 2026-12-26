// ---------- the trees of the mountain wood, grown branch by branch (the one flight only: world V, and as pictures for the far trees of I and T) ----------
// Spruce, fir, larch, beech and old trees with dead tops. A tree is a trunk with whorls of branches; every branch is a bent frond, folded along its middle, whose twigs and needles were drawn one by one into a sheet.
// Two things that never change with time give the light between the trees: a shadow map of the sun over the whole way, and a volume with the light of the sky and of the lit leaves (sweeps through the crowns).
// Land axes as in 38h_alp.js (metres, y = 0 at the rail top). A model has height 1 and its foot at 0; its crown begins at .07.
const FIRWOOD=(()=>{const NC=12,ST=15,N_=R=>()=>Math.sqrt(-2*Math.log(1-R()*.999999))*cos(TAU*R());let S=null;
 // which model stands for which cell of the far trees: 0-6 conifers, 7-9 beeches, 10 low beeches, 11 young spruces. rad: how wide the crown is at u (0 at its foot, 1 at the top), in parts of height x width
 const KIND=[{r:.208,p:.74},{r:.182,p:.80},{r:.226,p:.68},{r:.204,p:.78},{r:.186,p:.84},{r:.214,p:.74},{r:.205,p:.62},{r:.262,d:1},{r:.248,d:1},{r:.226,d:1},{r:.27,d:1,h:.66},{r:.24,p:.74,h:.72},{r:.27,d:1},{r:.22,d:1},{r:.28,d:1}];
 const wide=(k,u)=>{const q=KIND[k];u/=(q.h||1);if(u<0||u>1)return 0;return q.d?q.r*sqrt(clamp(1.22-u*1.2,0,1))*sstep(-.1,.25,u):q.r*Math.pow(1-u,q.p)*(1-.35*exp(-u*9))+.008;};
 // ---- the sheet: along v (0 at the trunk, 1 at the tip), across u (0-1 is .62 of the length)
 // first picture: light on the needle, how fresh it is, wood, cover; second: normal across and along, how open it lies, light that comes through. All times the cover
 function sheet(){const ND=[],LF=[];
  for(let c=0;c<NC;c++){const R=rng(4100+c*37),g=N_(R),X=x=>((c+.5+x/.62*.95)/NC)*2-1,Y=y=>(.014+y*.968)*2-1,
    put=(L,x,y,ex,ey,w,sh,fr,wd,nx,ny,z,th)=>L.push(X(x),Y(y),X(ex),Y(ey),w,sh,fr,wd,clamp(nx,-.95,.95)*.5+.5,clamp(ny,-.95,.95)*.5+.5,clamp(z,.01,.99),th),
    // a twig from x,y in the direction a (0: along the frond, + to the right) with its needles; gives back its points
    twig=(x,y,a,len,o)=>{const n=max(2,Math.ceil(len/.028)),P=[[x,y,a]];for(let i=0;i<n;i++){const q=P[i],b=q[2]+(o.bend||0)/n+g()*(o.kink||0);P.push([q[0]+sin(b)*len/n,q[1]+cos(b)*len/n,b]);}
     const at=s=>{const u=clamp(s,0,.9999)*n,i=u|0,t=u-i,p=P[i],q=P[i+1];return[mix(p[0],q[0],t),mix(p[1],q[1],t),q[2]];},z=o.z??.5,k0=.80+.32*R();
     if(o.r)for(let i=0;i<n;i++)put(LF,P[i][0],P[i][1],P[i+1][0],P[i+1][1],o.r*(1-.72*i/n),.50*k0,0,1,0,0,z-.02,-1);
     if(o.nl){const m=Math.round(len*o.dens);for(let k=0;k<m;k++){const s=(k+R())/m,q=at(s),sd=k%2?1:-1,top=R()<(o.top||0),b=q[2]+sd*o.sp*(top?.35*R():.72+.5*R()),l=o.nl*(1-.45*s*s*s)*(.72+.5*R()),d=[sin(b),cos(b)],young=sstep(.55,1,s)*(o.young||0);
       put(ND,q[0],q[1],q[0]+d[0]*l,q[1]+d[1]*l,o.nw*(.8+.4*R()),k0*(.62+.30*R()+(top?.14:0))*(1+.25*young),clamp(o.fr*(.5+R())+young,0,1),0,d[0]*(top?.25:.62)+g()*.10,d[1]*(top?.25:.62)+g()*.10,z+(top?.05:0)+.03*R(),.26+.24*R());}}
     return at;},
    env=(v,p)=>min(1,Math.pow(max(v-.015,0)/.20,.7))*Math.pow(1-v,p)*1.16+.05,
    // the frond of a conifer: twigs left and right of the middle, and on them smaller ones
    comb=o=>{twig(0,0,0,.965,{r:o.r,nl:o.nl,nw:o.nw,dens:o.dens,sp:o.sp,fr:o.fr,top:o.top,young:o.young,z:.62,bend:g()*.04});const n=o.n*2;for(let i=0;i<n;i++){const v=mix(.05,.955,(i+.8*R())/n),sd=i%2?1:-1,a=sd*rad(mix(o.a0,o.a1,v)+g()*o.da),l=o.w*env(v,o.p)*(.76+.36*R())*(R()<(o.gap||0)?.35:1),z=.30+.30*R();
      const at=twig(0,v,a,l,{r:o.r*.42,nl:o.nl,nw:o.nw,dens:o.dens,sp:o.sp,fr:o.fr,top:o.top,young:o.young,z,bend:-sd*o.b*(.6+.8*R()),kink:.02}),m=floor(l/o.s2);
      for(let k=1;k<=m;k++){const t=(k-.3+.4*R())/(m+.4),q=at(t),s2=k%2?1:-1;twig(q[0],q[1],q[2]+s2*rad(o.a2+g()*8),l*o.l2*(1-t*.62)*(.65+.6*R()),{r:o.r*.25,nl:o.nl*.92,nw:o.nw,dens:o.dens,sp:o.sp,fr:o.fr,top:o.top,young:o.young,z:z+(s2*sd>0?.07:-.08),bend:-s2*o.b*.8});}}},
    cone=(x,y,a,l)=>{const n=26;for(let i=0;i<n;i++){const t=i/n,s=i%3-1,w=l*.17*sin(PI*min(.97,t*.86+.12)),b=a+s*.5;put(LF,x+sin(a)*l*t+cos(a)*s*w*.55,y+cos(a)*l*t-sin(a)*s*w*.55,x+sin(a)*l*(t+.13)+cos(a)*s*w*.9,y+cos(a)*l*(t+.13)-sin(a)*s*w*.9,w*.62,.62+.5*R()-.12*abs(s),.1,.82,s*.7,.2,.86+.004*i/n,-1);}},
    leaf=(x,y,a,l,w,z,o)=>{const t=[g()*.42,g()*.42];put(LF,x,y,x+sin(a)*l,y+cos(a)*l,w,(.80+.34*R())*(o.k||1),clamp(o.fr+g()*.18,0,1),0,t[0],t[1],z,.75+.25*R());},
    leafy=o=>{const at0=twig(0,0,0,.90,{r:o.r,kink:.05,z:.4}),n=o.n*2,put1=(at,l0,m,z,s0)=>{for(let k=0;k<m;k++){const t=(k+.6)/m,q=at(t),s=k%2?1:-1,l=o.l*(.72+.42*R())*(1-.25*t*t);leaf(q[0],q[1],q[2]+(k===m-1?g()*.2:s*rad(48+g()*13)),l,l*o.lw,z+.12*R(),o);}};
      for(let i=0;i<n;i++){const v=mix(.10,.93,(i+.5*R())/n),sd=i%2?1:-1,l=o.w*env(v,.62)*(.75+.4*R()),z=.18+.42*R(),at=twig(0,v*.90,sd*rad(mix(66,34,v)+g()*7),l,{r:o.r*.5,kink:.05,z,bend:-sd*.35});put1(at,l,max(2,Math.round(l/o.d)),z,sd);const m=floor(l/.074);
       for(let k=1;k<=m;k++){const q=at((k-.4)/(m+.4)),s=k%2?1:-1,l2=l*.40*(.7+.5*R());put1(twig(q[0],q[1],q[2]+s*rad(44+g()*8),l2,{r:o.r*.3,kink:.05,z:z-.06}),l2,max(2,Math.round(l2/o.d)),z-.10+.25*R(),s);}}put1(at0,.9,20,.66,1);};
   const sp={r:.0072,nl:.0205,nw:.0025,dens:440,sp:rad(56),fr:.16,top:.34,young:.55,p:.80,a0:70,a1:36,da:6,b:.42,s2:.030,a2:44,l2:.42,w:.300,n:18};
   if(c===0)comb(sp);else if(c===1)comb({...sp,n:15,w:.285,a0:64,b:.62,gap:.14});else if(c===2){comb({...sp,n:16,gap:.08});for(let i=0;i<9;i++){const v=.42+.5*R(),s=i%2?1:-1;cone(s*(.05+.12*R())*(1.2-v),v,PI*(.80+.4*R())*1,.085+.03*R());}}
   else if(c===3){/* twigs that hang from a bough: the bough runs along the left edge */const o=sp;twig(-.265,0,0,.96,{r:.008,nl:o.nl,nw:o.nw,dens:o.dens,sp:o.sp,fr:.16,top:.3,z:.7});for(let i=0;i<30;i++){const v=mix(.04,.95,(i+R()*.7)/30),l=(.20+.36*R())*env(v,.55),z=.2+.4*R(),at=twig(-.265,v,rad(90-14*v+g()*9),l,{r:.003,nl:o.nl,nw:o.nw,dens:o.dens,sp:o.sp*.85,fr:.14,top:.3,young:.5,z,bend:.25*g()}),m=floor(l/.042);for(let k=1;k<=m;k++){const q=at((k-.4)/(m+.4)),s=k%2?1:-1;twig(q[0],q[1],q[2]+s*rad(36+g()*8),l*.26*(.6+.7*R()),{r:.0018,nl:o.nl*.9,nw:o.nw,dens:o.dens,sp:o.sp*.85,fr:.14,top:.3,z:z-.06,bend:-s*.3});}}}
   else if(c===4||c===5)comb({...sp,r:.0080,nl:.0245,nw:.0027,dens:360,sp:rad(66),fr:.08,top:.16,young:.42,p:.62,a0:60,a1:44,da:3,b:.16,s2:.050,a2:47,l2:.44,w:.305,n:c===4?13:11,gap:c===5?.10:0});
   else if(c===6||c===7){/* larch: thin boughs with tufts of soft needles */const tuft=(q,z)=>{const m=13,l=.030*(.8+.4*R()),f=.45+.4*R();for(let k=0;k<m;k++){const b=q[2]+(k/m-.5)*rad(300)+g()*.2;put(ND,q[0],q[1],q[0]+sin(b)*l,q[1]+cos(b)*l,.0026,.70+.42*R(),f,0,sin(b)*.5,cos(b)*.5,z+.04*R(),.62);}},run=(x,y,a,l,o)=>{const at=twig(x,y,a,l,o),m=Math.round(l/.021);for(let k=0;k<m;k++)tuft(at((k+.5)/m),o.z+.05);return at;};
     run(0,0,g()*.03,.95,{r:.0068,z:.6,kink:.03});for(let i=0;i<30;i++){const v=mix(.07,.95,(i+R()*.8)/30),s=i%2?1:-1,l=.30*env(v,.60)*(.55+.6*R()),z=.25+.35*R(),at=run(0,v,s*rad(mix(66,40,v)+g()*9),l,{r:.0030,z,kink:.05,bend:-s*.5}),m=floor(l/.085);for(let k=1;k<=m;k++){const q=at((k-.3)/(m+.5)),t=k%2?1:-1;run(q[0],q[1],q[2]+t*rad(46+g()*9),l*.34*(.6+.6*R()),{r:.0020,z:z-.05,kink:.05});}}}
   else if(c===8)leafy({r:.0058,n:11,w:.30,l:.060,lw:.62,d:.044,fr:.36});else if(c===9)leafy({r:.0058,n:10,w:.31,l:.068,lw:.62,d:.050,fr:.50});
   else if(c===10){/* a dead bough with lichen */const br=(x,y,a,l,r,d)=>{const at=twig(x,y,a,l,{r,z:.5,kink:.09,bend:g()*.4});if(d<3)for(let k=0;k<(d?4:13);k++){const q=at(.12+.86*(k+R())/(d?4:13)),s=k%2?1:-1;br(q[0],q[1],q[2]+s*rad(52+g()*14),l*(d?.42:.30)*(.6+.7*R()),r*.46,d+1);}if(d>0)for(let k=0;k<5;k++){const q=at(R());if(R()<.5)for(let i=0;i<9;i++){const b=TAU*R(),e=.012*(.5+R());put(ND,q[0],q[1],q[0]+sin(b)*e,q[1]+cos(b)*e,.003,.9+.4*R(),.35,.35,sin(b)*.4,cos(b)*.4,.6,.4);}}};br(0,0,0,.93,.0105,0);}
   else{/* the shoot at the top of a tree */const o={...sp,r:.012,nl:.030,nw:.0034,dens:330};twig(0,0,0,.95,{...o,z:.6});for(let k=0;k<6;k++)for(const s of[-1,1]){const v=.10+.135*k;twig(0,v,s*rad(52-26*v+g()*6),.24*(1-v*.82),{...o,r:.007,z:.4+.2*R(),bend:-s*.55});if(k<4)twig(0,v+.03,s*rad(24+g()*8),.15*(1-v),{...o,r:.005,z:.65,bend:-s*.3});}}
  }
  const rt=new RT(3072,512,2,{mips:true,fmt:gl.RGBA8,ms:4,depth:true}),VS=(n,body)=>`#version 300 es
precision highp float;layout(location=0)in vec4 aE;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;out vec4 vA,vB;out vec2 vQ;flat out float vZ;
void main(){int i=gl_VertexID;vec2 px=vec2(1536.,256.),a=aE.xy*px,b=aE.zw*px,d=b-a;float l=max(length(d),1e-3);d/=l;vec2 n=vec2(-d.y,d.x);float w=max(aA.x*512.,.55),s,t;${body}
 vec2 p=a+d*l*t+n*w*s;vA=aA;vB=aB;vQ=vec2(s,t);vZ=aB.z;gl_Position=vec4(p/px,1.-aB.z*2.+(1.-t)*.004,1.);}`,
   FS=`in vec4 vA,vB;in vec2 vQ;flat in float vZ;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){float s=vA.y,f=vA.z;vec2 k=vB.xy;if(vB.w>.6&&vA.x>.02){float x=abs(vQ.x),rib=smoothstep(.10,.0,x),v=abs(fract(vQ.y*7.-x*1.1)-.5);s*=mix(.84,1.10,smoothstep(.10,.34,v))+.20*rib;f*=mix(1.15,.85,vQ.y);k+=vec2(vQ.x*.16,0.);}
  else if(vB.w>=0.)s*=mix(.66,1.12,vQ.y);o0=vec4(clamp(vec3(s*.80,f,vA.w),0.,1.),1.);o1=vec4(clamp(k,0.,1.),clamp(.20+.85*vZ,0.,1.),max(vB.w,0.));}`,
   pN=new Prog('fwneedle',FS,VS(0,'t=i==2?1.:0.;s=i==0?-.5:i==1?.5:0.;')),pL=new Prog('fwleaf',FS,VS(1,'int k=i/2;t=float(k)*.2;float side=i%2==0?-1.:1.;bool wd=aB.w<0.;s=side*(wd?.5:.5*pow(max(sin(3.14159*pow(t,.82)),0.),.8));')),
   draw=(p,L,n,mode)=>{const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),gl.STATIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1);}p.use({});gl.drawArraysInstanced(mode,0,n,L.length/12);gl.bindVertexArray(null);gl.deleteVertexArray(vao);gl.deleteBuffer(b);};
  rt.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);draw(pL,LF,12,gl.TRIANGLE_STRIP);draw(pN,ND,3,gl.TRIANGLES);gl.depthFunc(gl.LESS);rt.resolve();
  const e=gl.getExtension('EXT_texture_filter_anisotropic');for(const t of rt.tex){gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,6);if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);for(const r of rt.rb)gl.deleteRenderbuffer(r);gl.deleteFramebuffer(rt.mfb);rt.rb=[];rt.mfb=null;rt.ms=0;S.count=[ND.length/12,LF.length/12];return rt.tex;}
 // ---- the models
 // a frond along the points P: three vertices at every point (left edge, middle, right edge), the halves hang down by the angle fold. ao, out: values at the foot and at the tip
 const ENV=[t=>min(.42+2.6*t,1.16-(t-.25)*1.10),t=>min(.42+2.6*t,1.16-(t-.25)*.95),t=>1];
 const strip=(o,P,up,W,fold,cell,rk,ao,out,ev=0)=>{const n=P.length-1,b=o.v.length/ST,c=cos(fold),q=sin(fold);
  for(let i=0;i<=n;i++){const a=V.norm(V.sub(P[min(i+1,n)],P[max(i-1,0)])),s=V.norm(V.cross(a,up)),u=V.cross(s,a),t=i/n,e=clamp(ENV[ev](t),.24,1);
   for(let k=-1;k<2;k++){const m=k*W*.5*e,h=-abs(k)*W*.5*e*q;o.v.push(P[i][0]+s[0]*m*c+u[0]*h,P[i][1]+s[1]*m*c+u[1]*h,P[i][2]+s[2]*m*c+u[2]*h,rk,...V.norm([u[0]*c+s[0]*k*q,u[1]*c+s[1]*k*q,u[2]*c+s[2]*k*q]),mix(ao[0],ao[1],t),...a,mix(out[0],out[1],t),(cell+.5+k*.485*e)/NC,.014+.972*t,0);}}
  for(let i=0;i<n;i++)for(let k=0;k<2;k++){const a=b+i*3+k;o.I.push([rk,a,a+3,a+1],[rk,a+1,a+3,a+4]);}};
 // half a frond that hangs from the points P straight down by W (the hanging twigs of a spruce)
 const curtain=(o,P,W,rk,ao,out,lean)=>{const n=P.length-1,b=o.v.length/ST;for(let i=0;i<=n;i++){const a=V.norm(V.sub(P[min(i+1,n)],P[max(i-1,0)])),s=V.norm(V.cross(a,[0,1,0])),t=i/n,N=V.norm(V.add(s,[0,.25,0])),e=clamp(ENV[0](t),.3,1);for(let k=0;k<2;k++)o.v.push(P[i][0]+s[0]*lean*W*k,P[i][1]-W*k*e,P[i][2]+s[2]*lean*W*k,rk,...N,mix(ao[0],ao[1],t)*(k?.82:1),...a,mix(out[0],out[1],t)*(1+.3*k),(3+.06+.90*k*e)/NC,.014+.972*t,0);}
  for(let i=0;i<n;i++){const a=b+i*2;o.I.push([rk,a,a+2,a+1],[rk,a+1,a+2,a+3]);}};
 // trunk or bough: rings along the points P with the radii Q
 const stem=(o,P,Q,n,rk,ao=.5)=>{const m=P.length,b=o.v.length/ST;for(let i=0;i<m;i++){const a=V.norm(V.sub(P[min(i+1,m-1)],P[max(i-1,0)])),s=V.norm(V.cross(a,abs(a[0])>.8?[0,0,1]:[1,0,0])),u=V.cross(s,a);for(let k=0;k<=n;k++){const h=k/n*TAU,d=V.add(V.mul(s,cos(h)),V.mul(u,sin(h)));o.v.push(...V.mad(P[i],d,Q[i]),rk,...d,ao,...a,0,k/n,P[i][1],1);}}for(let i=0;i<m-1;i++)for(let k=0;k<n;k++){const a=b+i*(n+1)+k;o.I.push([rk,a,a+n+1,a+1],[rk,a+1,a+n+1,a+n+2]);}};
 // the way of a bough from p in the direction az (degrees above the level: e at the foot, then sinking by dr and turning up again by tip)
 const bough=(p,az,e,L,dr,tip,n,sw=0)=>{const P=[p];for(let i=0;i<n;i++){const t=(i+.5)/n,b=rad(e-dr*sin(PI*min(1,t*1.15))+tip*t*t),a=az+sw*t,q=P[i];P.push([q[0]+cos(a)*cos(b)*L/n,q[1]+sin(b)*L/n,q[2]+sin(a)*cos(b)*L/n]);}return P;};
 // o: r, p crown form (as KIND) | lo foot of the crown | d0, d1 distance of the whorls at the top and further down | nb boughs in a whorl | e0, e1 lift of the boughs at the foot and at the top | dr, tip | fold | cells | side: smaller fronds | cur: hanging twigs | rag: how uneven | dead: share of bare boughs, top: bare above
 function conifer(seed,q){const R=rng(seed*131+7),g=N_(R),o={v:[],I:[]},ph=R()*TAU,p2=R()*TAU,lx=g()*.010,lz=g()*.010,ax=h=>[lx*sin(h*3+ph),h,lz*sin(h*2.6+p2)],prof=t=>Math.pow(clamp(1-t,0,1),q.p)*(1-.35*exp(-t*9)),tr=h=>.0112*Math.pow(1-h*.985,.9)+.0005;
  stem(o,[0,.03,.12,.28,.46,.64,.82,.93,.99].map(ax),[.0185,.0128,.0114,...[.28,.46,.64,.82,.93,.99].map(tr)],8,0,.35);
  let h=.985,d=q.d0,w=0;const nw=1/(1-q.lo);
  while(h>q.lo){const t=(h-q.lo)*nw,n=max(3,Math.round(q.nb*(.72+.56*R())*(t>.93?.75:1)));
   for(let j=0;j<n;j++){const az=w*2.39996+j/n*TAU+g()*.24,hh=h+g()*q.jit,rag=1+q.rag*sin(az*2+ph+h*5)+q.rag*.8*sin(az*3+h*21+p2),L=(q.r*prof(t)*rag*mix(.72,1.13,R())+.010)*(R()<.05?.55:1),bare=h>(q.top||9)?1:R()<(q.dead||0)*(1-t)?1:0,p=ax(hh),e=mix(q.e0,q.e1,Math.pow(t,1.3))+g()*q.je,big=sstep(.03,.09,L),ns=L>.05?4:3,P=bough(p,az,e,L*(bare?.62:1),q.dr*(.7+.6*R())*(.35+.65*big),q.tip*(.6+.8*R()),ns,g()*.18),A=clamp(mix(.62,1,Math.pow(t,.6)),0,1),rk=.02+.52*R(),up=V.norm([g()*q.rol,1,g()*q.rol]);
    if(bare){strip(o,P,up,L*.50,rad(12),10,rk*.8,[.25,.9*A],[0,1],1);continue;}
    const cell=q.cells[floor(R()*q.cells.length)],cn=q.cone&&t>.62&&R()<.55?2:cell;strip(o,P,up,L*.66*(q.wf||1)*(L<.03?1.35:1),rad(q.fold*(.75+.5*R())),cn,rk,[.10,A],[0,1],0);
    // twigs that hang down, and fronds left and right of the bough that make it a fan
    if(q.cur&&L>.045)curtain(o,P,L*q.cur*(.75+.5*R()),.30+.45*R(),[.12,.86*A],[0,1],g()*.35);
    if(q.side&&L>.034){const m=L>.10?4:L>.065?3:2;for(let k=0;k<m;k++){const s=k%2?1:-1,u=mix(.26,.74,(k+R()*.9)/m),i=min(ns-1,floor(u*ns)),f=u*ns-i,b=V.mix(P[i],P[i+1],f),a2=az+s*rad(mix(56,34,u)+g()*8),l=L*q.side*(1.05-u*.62)*(.75+.5*R());strip(o,bough(V.add(b,[0,-.012*L,0]),a2,mix(e*.4,-6,.6)+g()*7,l,q.dr*.6,q.tip*.7,3),up,l*.70,rad(q.fold*(.6+.6*R())),cell,.42+.56*R(),[mix(.10,A,u*.8),A*mix(.85,1,u)],[u*.8,1],0);}}}
   h-=d*(.80+.40*R());d=min(q.d1,d*1.10);w++;}
  // bare dead twigs on the trunk below the crown and inside it; those marked .3 stay where they are when the crown begins higher up
   for(let i=0;i<34;i++){const y=.045+.40*Math.pow(R(),.8),az=R()*TAU,L=mix(.022,.085,R()*R())*(1-.3*y),b0=o.v.length/ST;strip(o,bough(ax(y),az,mix(-22,10,R()),L,10,0,2),V.norm([g()*.5,1,g()*.5]),L*.62,rad(6),10,.30+.62*R(),[.30,.55],[0,.5],1);for(let k=b0;k<o.v.length/ST;k++)o.v[k*ST+14]=.3;}
  for(let i=0;i<14;i++){const y=mix(q.lo*.4,q.lo+.45*(1-q.lo),R()),az=R()*TAU,L=q.r*mix(.25,.65,R());strip(o,bough(ax(y),az,mix(-12,14,R()),L,8,0,2),[0,1,0],L*.55,rad(8),10,.55+.45*R(),[.12,.3],[0,.6],1);}
  if(!q.top)for(const a of[0,PI/2])strip(o,[[0,.955,0],[lx*.3,.98,lz*.3],[lx*.6,1.006,lz*.6]].map((p,i)=>V.add(p,[ax(.985)[0],0,ax(.985)[2]])),[cos(a+ph),0,sin(a+ph)],.036,0,11,.01+a*.05,[.8,1],[.4,1],2);
  return o;}
 // a broad crown out of boughs: each is a dome of sprays that lie in layers; stems lead to them
 function beech(seed,q){const R=rng(seed*173+31),g=N_(R),o={v:[],I:[]},ph=R()*TAU,LB=[],yc=q.y0+q.ry*.42;
  const n=q.n;for(let i=0;i<n;i++){const u=1-(i+.4)/n*1.28,s=sqrt(max(0,1-u*u)),a=i*2.39996+ph+g()*.25,k=1+.13*sin(a*2+ph)+g()*.06;LB.push([[cos(a)*s*q.r*.60*k,yc+u*q.ry*.62*(1+g()*.05),sin(a)*s*q.r*.60*k],q.r*mix(.42,.60,R())*(u>.7?.9:1)]);}
  const T=[[0,0,0],[g()*.006,.12,g()*.006],[g()*.012,q.y0,g()*.012],[g()*.02,yc,g()*.02],[g()*.03,yc+q.ry*.40,g()*.03]];{/* a trunk bends, it has no knees */const P=[T[0],[0,.03,0],...T.slice(1)],Q=[.026,.0175,.0155,.0140,.0095,.0035],A=[],B=[],n=P.length-1;for(let k=0;k<=n*4;k++){const i=min(n-1,k>>2),t=k/4-i,c=j=>P[clamp(j,0,n)],h=(a,b,c,d)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));A.push([h(c(i-1)[0],c(i)[0],c(i+1)[0],c(i+2)[0]),mix(P[i][1],P[i+1][1],t),h(c(i-1)[2],c(i)[2],c(i+1)[2],c(i+2)[2])]);B.push(mix(Q[i],Q[i+1],t));}
   // the foot spreads into roots
   A.splice(0,4,[0,-.008,0],[0,.003,0],[0,.009,0],[0,.019,0]);B.splice(0,4,.048,.036,.0280,.0220);stem(o,A,B,9,0,.35);
   for(let k=0;k<5;k++){const a=(k+.6*hash1(k*7.7+seed))/5*TAU+ph,b=a+.5*(hash1(k*3.1+seed)-.5),l=.8+.6*hash1(k*5.3+seed);const P=[[cos(a)*.012,.026,sin(a)*.012],[cos(a)*.031*l,.0095,sin(a)*.031*l],[cos(b)*.052*l,.0048,sin(b)*.052*l],[cos(b)*.080*l,-.004,sin(b)*.080*l]],e=o.v.length;stem(o,P,[.0130,.0088,.0060,.0035],6,0,.35);for(let j=e,i=0;j<o.v.length;j+=ST,i++){const y=P[i/7|0][1];o.v[j+1]=y+(o.v[j+1]-y)*.8;}}}
  LB.forEach(([c,r],i)=>{const b=V.mix(T[2],T[3],clamp((c[1]-q.y0)/q.ry*.9+.1+g()*.1,0,1)),m=V.add(V.mix(b,c,.5),[0,-.012,0]);stem(o,[b,m,V.mix(b,c,.95)],[.0078,.0052,.0022],5,.02+.3*R(),.3);
   const k=q.k;for(let j=0;j<k;j++){let e;do e=V.norm([g(),g()*.9+.30,g()]);while(e[1]<-.55);const f=mix(.72,1.04,Math.pow(R(),.6)),p=V.add(c,[e[0]*r*f,e[1]*r*f*.82,e[2]*r*f]);let deep=1;for(const[c2,r2]of LB)if(c2!==c){const d=V.len(V.sub(p,c2))/r2;deep=min(deep,sstep(.55,1.15,d));}if(deep<.12)continue;
    const out=V.norm(V.add(V.mul(e,.9),V.norm([p[0]+1e-5,(p[1]-yc)*.6,p[2]]))),d=V.norm([out[0]+g()*.32,out[1]*.45-.10+g()*.16,out[2]+g()*.32]),l=r*q.l*(.74+.5*R()),up=V.norm(V.add([g()*.38,.85,g()*.38],V.mul(e,.70))),hgt=clamp((p[1]-q.y0)/(q.ry*1.4),0,1),A=mix(.42,1,deep)*mix(.55,1,sstep(.0,.65,hgt)),q0=V.mad(p,d,-l*.35);
    strip(o,[q0,V.add(V.mad(p,d,l*.18),[0,.02*l,0]),V.add(V.mad(p,d,l*.65),[0,-.10*l,0])],up,l*.66,rad(10+12*R()),R()<.5?8:9,.04+.94*R(),[A*.55,A],[.5,1],1);}
   for(let j=0;j<5;j++){const a=R()*TAU,l=r*.8;strip(o,bough([c[0]*.75,c[1]-r*.3,c[2]*.75],a,g()*12,l,6,0,2),[0,1,0],l*.66,rad(10),8,.35+.6*R(),[.10,.22],[.2,.6],1);}});
  return o;}
 const add=(o,m,k,x,z,yaw)=>{const c=cos(yaw),s=sin(yaw),b=o.v.length/ST,t=(a,b)=>[a*c+b*s,b*c-a*s],v=m.v;for(let i=0;i<v.length;i+=ST){const p=t(v[i],v[i+2]),n=t(v[i+4],v[i+6]),a=t(v[i+8],v[i+10]);o.v.push(p[0]*k+x,v[i+1]*k,p[1]*k+z,v[i+3],n[0],v[i+5],n[1],v[i+7]*.94,a[0],v[i+9],a[1],v[i+11],v[i+12],v[i+13],v[i+14]);}for(const q of m.I)o.I.push([q[0],q[1]+b,q[2]+b,q[3]+b]);return o;};
 let MO=null;function models(){if(MO)return MO;const sp={lo:.075,d0:.0125,d1:.0275,nb:5.4,e0:-10,e1:40,je:7,dr:14,tip:28,fold:36,cells:[0,1],side:.54,cur:.32,jit:.007,rag:.12,cone:1,dead:.05,rol:.20},
   L=[conifer(1,{...sp,...KIND[0]}),conifer(2,{...sp,...KIND[1],e0:-20,dr:20,tip:36,cur:.36,nb:4.8,rag:.10}),conifer(3,{...sp,...KIND[2],e0:-22,dr:22,tip:30,cur:.40,d1:.036,nb:5,rag:.20,dead:.16,jit:.010}),
    conifer(4,{...sp,...KIND[3],e0:-4,e1:30,je:9,dr:6,tip:10,fold:24,cells:[4,5],cur:0,side:.60,d1:.031,d0:.014,nb:6.4,jit:.004,rag:.06,cone:0,wf:1.16,dead:.03,rol:.36}),conifer(5,{...sp,...KIND[4],e0:-10,e1:34,je:10,dr:8,tip:12,fold:26,cells:[4,5],cur:0,side:.56,d1:.030,d0:.0135,nb:6,jit:.005,rag:.09,cone:0,wf:1.12,dead:.06,rol:.36}),
    conifer(6,{...sp,...KIND[5],e0:-6,e1:40,dr:12,tip:26,fold:22,cells:[6,7],cur:0,side:.62,d1:.036,d0:.017,nb:4.8,jit:.012,rag:.16,cone:0,wf:1.1,dead:.08,rol:.30}),conifer(7,{...sp,...KIND[6],e0:-24,dr:22,cur:.42,d1:.040,nb:4.4,rag:.26,dead:.30,top:.80,jit:.012}),
    beech(1,{r:.262,ry:.60,y0:.26,n:19,k:42,l:.68}),beech(2,{r:.248,ry:.62,y0:.24,n:18,k:43,l:.70}),beech(3,{r:.226,ry:.68,y0:.20,n:18,k:42,l:.72})];
  const o10={v:[],I:[]},o11={v:[],I:[]},b1=beech(4,{r:.27,ry:.74,y0:.10,n:9,k:30,l:.84}),b2=beech(5,{r:.25,ry:.76,y0:.08,n:8,k:30,l:.86});add(o10,b1,.62,-.075,.02,.4);add(o10,b2,.50,.10,-.07,2.1);add(o10,b1,.40,.05,.13,4.0);
  const y1=conifer(8,{...sp,...KIND[0],r:.20,d1:.052,d0:.022,cone:0,dead:0,nb:4.6,lo:.03}),y2=conifer(9,{...sp,...KIND[3],r:.20,d1:.056,d0:.026,e0:0,e1:30,dr:5,tip:9,fold:13,cells:[4,5],cur:0,cone:0,dead:0,nb:5,wf:1.16,lo:.03});add(o11,y1,.68,-.05,-.03,.3);add(o11,y2,.52,.10,.05,1.9);add(o11,y1,.42,-.06,.12,3.7);add(o11,y2,.33,.05,-.12,5.0);
  L.push(o10,o11,...OLDWOOD.grow(strip).crown);return MO=L;}
 // ---- drawing. Per tree: [x, foot y, z, height | yellowness, sunlight, mist, valley mist | width, turn, foot of the crown, top | when she passes it (picture), how much it gives, her way there x, z]
 const VS=`#version 300 es
precision highp float;layout(location=0)in vec4 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aG;layout(location=3)in vec3 aC;layout(location=4)in vec4 aT;layout(location=5)in vec4 aU;layout(location=6)in vec4 aV;layout(location=7)in vec4 aW;
uniform mat4 uVP,uPVP;uniform vec3 uEye,uOf,uOfP;uniform vec4 uLod;uniform vec3 uWi;/* picture now, half a picture before, how much moves */out vec3 vP,vN,vG;out vec4 vA;out vec3 vB;flat out vec4 vI,vK;out vec4 vC,vPC;
// the wind in the crowns, and the push of air that she leaves behind
vec3 sway(vec3 p,float f){float y=clamp((p.y-aT.y)/aT.w,0.,1.),t=f/30.,r=aV.y,a=y*y*aT.w*.0085;vec2 b=vec2(sin(t*1.25+r*7.+aT.x*.21),sin(t*1.05+r*5.+aT.z*.19))*a*(.7+.5*sin(t*.37+aT.x*.05));float u=(f-aW.x)/30.;
 float k=aW.y*y*y*(u<0.?.30*exp(u*5.):exp(-u*1.1)*(.30*exp(-u*8.)+cos(u*5.2-1.1)*smoothstep(0.,.25,u)*1.05));float l=aG.w*aG.w*.010*aT.w*.25*sin(t*4.1+dot(p,vec3(1.7,2.3,1.9)))*(1.+3.*abs(k));return vec3(b.x+aW.z*k,-abs(k)*.12+l,b.y+aW.w*k);}
void main(){float s=sin(aV.y),c=cos(aV.y),h=aT.w,w=h*aV.x,b=aV.z,sy=1.;bool tr=aC.z>.2;vec3 p=aP.xyz;if(b>.001&&!tr){sy=(1.-b)/.93;p.y=b+(p.y-.07)*sy;}p=vec3((p.x*c+p.z*s)*w,p.y*h,(p.z*c-p.x*s)*w)+aT.xyz;sy*=h;
 vN=normalize(vec3((aN.x*c+aN.z*s)/w,aN.y/sy,(aN.z*c-aN.x*s)/w));vG=normalize(vec3((aG.x*c+aG.z*s)*w,aG.y*sy,(aG.z*c-aG.x*s)*w));vec3 e=uEye-uOf;float td=length(e-aT.xyz-vec3(0.,h*.55,0.)),q=mix(1.,.34,smoothstep(uLod.z,uLod.w,td));
 vec3 g=p;if(uWi.z>0.){p+=sway(g,uWi.x)*uWi.z;g+=sway(g,uWi.y)*uWi.z;}vP=p;vA=vec4(aC.xy,aN.w,smoothstep(q,q+.07,aP.w));vB=vec3(td,clamp((aP.y-.07)/.93,0.,1.),aC.z);vI=vec4(aU.xy,1.-smoothstep(uLod.x,uLod.y,td),aG.w);vK=vec4(aU.zw,h,aT.y);
 vC=uVP*vec4(p+uOf,1.);vPC=uPVP*vec4(g+uOfP,1.);gl_Position=vC;}`;
 const VAR='in vec3 vP,vN,vG;in vec4 vA;in vec3 vB;flat in vec4 vI,vK;in vec4 vC,vPC;uniform sampler2D uFa,uFb;uniform vec3 uEye,uOf;';
 // light between the trees: sunSee: 0 in the shadow of the crowns, 1 in the sun; air: light of the sky, light that has gone through leaves, soft sun
 const LIGHT=`uniform sampler2DShadow uSunT;uniform sampler3D uAirT;uniform mat4 uSunM;uniform vec3 uAirO,uAirS;
vec3 air(vec3 p){vec3 a=textureLod(uAirT,(p-uAirO)*uAirS,0.).rgb;return a*a;}
float sunSee(vec3 p,float r){vec3 s=(uSunM*vec4(p,1.)).xyz;if(any(lessThan(s,vec3(.002)))||any(greaterThan(s,vec3(.998))))return air(p).b;vec2 k=r*vec2(uSunM[0][0]*uSunM[0][0]+uSunM[1][0]*uSunM[1][0]+uSunM[2][0]*uSunM[2][0],uSunM[0][1]*uSunM[0][1]+uSunM[1][1]*uSunM[1][1]+uSunM[2][1]*uSunM[2][1]);k=vec2(sqrt(k.x*r),sqrt(k.y*r));
 return .25*(texture(uSunT,vec3(s.xy+k*vec2(.35,.95),s.z))+texture(uSunT,vec3(s.xy+k*vec2(-.95,.35),s.z))+texture(uSunT,vec3(s.xy+k*vec2(-.35,-.95),s.z))+texture(uSunT,vec3(s.xy+k*vec2(.95,-.35),s.z)));}
`;
 // cover and what lies at a place of a frond
 const FROND=`bool frond(out vec4 a,out vec4 b,out float al,out vec3 n,vec3 v,float bias){a=texture(uFa,vA.xy,bias);float th=mix(mix(.38,.20,smoothstep(9.,42.,vB.x)),1.3,vA.w);al=clamp((a.a-th)/max(fwidth(a.a)*.9,.16)+.5,0.,1.)*vI.z;if(al<.05)return false;b=texture(uFb,vA.xy,bias)/max(a.a,.08);a.rgb/=max(a.a,.08);
 vec3 N=normalize(vN),T=normalize(vG-N*dot(vG,N)),S=cross(T,N);if(dot(N,v)<0.)N=-N;vec2 k=b.xy*2.-1.;n=normalize(N*sqrt(max(.12,1.-dot(k,k)))+S*k.x+T*k.y);return true;}
`;
 // what a needle gives back: x sunlight thrown back, y sunlight that comes through, z light of the sky. sh: sun there, k: sky there, L: to the sun
 const LEAF=`vec3 leafLight(vec4 a,vec4 b,vec3 n,vec3 v,vec3 L,float sh,float k){float d=dot(n,L),f=max(d,0.),r=max(-d,0.),g=pow(max(dot(-v,L),0.),5.),o=mix(.30,1.,b.z)*mix(.22,1.,vA.z);
 return vec3(sh*(f*1.02+.08)*a.r*1.25,sh*(r*.62+g*.80+.05)*b.w*(.35+.9*a.r),k*o*(.50+.50*n.y)*(.36+.92*a.r));}
`;
 // the floor of the wood: needles and old leaves, moss on the humps, bare earth and stones; lit like the trees
 const FLOOR=`uniform sampler2D uMoss,uBark;vec3 woodFloor(vec3 p,vec3 N,float d,out vec3 n){vec2 g=p.xz;vec4 a=texture(uMoss,g*.37),b=texture(uMoss,mat2(.8,.6,-.6,.8)*g*.071+.3),e=texture(uMoss,mat2(.28,.96,-.96,.28)*g*1.7+.1),c=texture(uBark,mat2(.6,.8,-.8,.6)*g*.8);float fine=exp(-d*.035);
 vec3 k=mix(vec3(.030,.022,.014),vec3(.112,.080,.050),clamp(c.g*.55+e.g*.45,0.,1.))*(.45+1.1*mix(.5,e.r,fine));float m=smoothstep(.40,.62,b.g*.65+a.g*.35+.5*(N.y-.93));k=mix(k,mix(vec3(.016,.036,.010),vec3(.074,.130,.028),clamp(a.r*.7+e.r*.6-.1,0.,1.)),m*.92);k=mix(k,vec3(.120,.115,.102)*(.45+1.1*c.r),smoothstep(.66,.74,b.b+.10*(c.r-.5))*(1.-.6*m));
 n=normalize(N+vec3(a.g-.5,0.,a.r-.5)*.55+vec3(e.g-.5,0.,e.r-.5)*.8*fine);return k*mix(1.,.55+.9*a.r,.7);}
vec3 woodLight(vec3 k,vec3 p,vec3 n,float d,float cl){vec3 A=air(p+vec3(0.,.8,0.));return k*(uSunC*3.1*max(dot(n,uSunD),0.)*sunSee(p+n*.08,max(.11,d*.0035))*cl+vec3(.40,.56,.62)*A.r*(.55+.45*n.y)+vec3(.30,.46,.12)*A.g*1.3+.010);}
`;
 // vK: mist at the foot, valley mist, height, foot. uKd: bark (38l_b_oldwood.js). uOwn: 1 for what may reach through the door, 2 is written then into the fourth number beside the depth
 const TRUNK=`uniform float uKd,uOwn;Skin bark(vec3 N,float z,float g,float m){float t=vP.y-vK.w;return skin(vec3(vP.x,t,vP.z)*m+vec3(vK.w*.37,0.,vK.z*.21),vec2(vA.x*max(1.,floor(.0716*vK.z*m+.5)),t*m),normalize(vG),N,uKd,mix(.66,.02,smoothstep(.1,uKd>1.5?2.6:4.2+2.*fract(vK.z*7.3),t*m))+(uKd>1.5?.26*g*clamp(1.6*dot(N,vec3(-.6,0.,.8))-.5,-1.2,1.):.30*g),z);}
`;
 const FS_DAY_=()=>G_IM+G_IV+VAR+LIGHT+OLDWOOD.GLOW()+OLDWOOD.LUT+OLDWOOD.BARK+FROND+LEAF+TRUNK+`uniform vec3 uTc[4];uniform float uWm;uniform vec2 uSft;/* crowns that rush past close to the eye: their sun evened out, or light and dark would beat too fast */layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 E=uEye-uOf-vP,v=normalize(E);float z=length(E),al=vI.z,hy=vB.y,q=dayAt(vP),gw=glowAt(vP);vec3 c=vec3(0.),A=air(vP+normalize(vN)*.7),w;float cl=uLvW.w>0.?lvSun(vP.xz):1.;
 if(vB.z>.5){if(al<.05)discard;vec3 n=normalize(vN);Skin s=bark(n,z,gw,1.);float sh=sunSee(vP+n*.05,.10)*cl,nl=dot(s.n,uSunD),o=s.cav*mix(.55,1.,smoothstep(0.,1.2,vP.y-vK.w));c=s.k*(uSunC*3.1*(max(nl,0.)+s.moss*.18*smoothstep(-.5,.3,nl))*sh+(vec3(.40,.56,.62)*A.r*(.62+.38*s.n.y)+vec3(.30,.46,.12)*A.g*1.3+.012)*o);w=s.k*glowOn(s.n)*o;}
 else{vec4 a,b;vec3 n;if(!frond(a,b,al,n,v,-.35))discard;float sh=sunSee(vP+n*.05+uSunD*.10,max(.09,z*.0035))*cl;float so=uSft.x*smoothstep(uSft.y,8.,z);sh=mix(sh,.36*A.b+.10,so*.88);vec3 l=leafLight(a,b,n,v,uSunD,sh,A.r);float y=clamp(vI.x+.45*(a.g-.18),0.,1.);
  vec3 S=mix(uTc[0],uTc[1],y),K=mix(uTc[2],uTc[3],vI.x);c=S*l.x*vI.y+mix(S,uTc[1],.65)*vec3(1.12,1.10,.50)*l.y*vI.y*.80+K*l.z*(.45+.75*hy)*1.35+S*A.g*(.25+.75*b.w)*a.r*mix(.35,1.,vA.z)*.42;
  // leaves in the sun not far from her were one flat bright tone: the light bends off, and the veins drawn on them count more
  {float nk=smoothstep(34.,12.,z),Y=dot(c,vec3(.3,.6,.1));c*=mix(1.,.45+.80*smoothstep(.25,.95,a.r),nk*smoothstep(.10,.35,Y));Y=dot(c,vec3(.3,.6,.1));float ov=max(Y-.12,0.);c*=mix(1.,(min(Y,.12)+ov/(1.+ov*6.))/max(Y,1e-4),nk);}
  // the last bushes in the sun before the dark wood stood there like flat cut paper (852-858): less sun reaches the ground there, and the hollows between their leaves are dark
  {float lb=smoothstep(5.,2.,vP.y-vK.w)*smoothstep(-55.,-30.,dot(vP-uDoor.xyz,uDoorN.xyz));c*=mix(1.,(.20+.75*smoothstep(.15,.95,a.r))*mix(.45,1.,vA.z),lb);}
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.30,.92,.62),a.b*.85);w=mix(vec3(.040,.100,.050),vec3(.105,.185,.045),y)*(.30+1.05*a.r)*mix(.25,.75,vA.z)*(.40+.60*b.z);w=mix(w,vec3(.10,.085,.065)*(.3+a.r),a.b*.85)*(glowOn(n)+glowOn(-v)*b.w*.45);}
 c*=q;if(gw>0.)c+=toV(look(w*gw));
 float gh=hy*vK.z,m=(vK.x*exp(-gh*.20)+max(vK.y,0.)*exp(-gh*.10))*.22*uWm;oC=vec4(haze(c,z,m),al);oV=vec4(vel(vC,vPC),z,1.+max(uOwn,step(vK.y,-.5)));}`;
 // in the glowing wood itself: only the light of its mist (coordinates and measure of its rooms)
 const FS_GLOW_=()=>VAR+OLDWOOD.GLOW()+OLDWOOD.BARK+FROND+TRUNK+OLDWOOD.VELO+`layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 e=vP-uEye;float z=length(e),al=vI.z;vec3 v=-e/z,c;vec4 hz=lhaze(-v,z);
 if(vB.z>.5){if(al<.05)discard;vec3 n=normalize(vN);Skin s=bark(n,z*uKs,1.,uKs);c=s.k*glowOn(s.n)*s.cav*mix(.55,1.,smoothstep(0.,1.2,(vP.y-vK.w)*uKs));}
 else{vec4 a,b;vec3 n;if(!frond(a,b,al,n,v,-.35))discard;float y=clamp(vI.x+.45*(a.g-.18),0.,1.);c=mix(vec3(.040,.100,.050),vec3(.105,.185,.045),y)*(.30+1.05*a.r)*mix(.25,.75,vA.z)*(.40+.60*b.z);c=mix(c,vec3(.10,.085,.065)*(.3+a.r),a.b*.85)*(glowOn(n)+glowOn(-v)*b.w*.45);}
 oC=vec4(c*hz.a+hz.rgb,al);oV=velW(vC,vPC);}`;
 // the pictures of the far trees: the same light as numbers (r: sun, g: sky) in the packing of the train scene
 const FS_BAKE=VAR+LIGHT+FROND+LEAF+`uniform vec3 uSunD,uBv;layout(location=0)out vec4 oC;void main(){vec3 v=uBv,l;float al=1.,sh;if(vB.z>.5){vec3 n=normalize(vN);sh=sunSee(vP+n*.02,.012);l=vec3(max(dot(n,uSunD),0.)*sh*.30,0.,.30*vA.z);}else{vec4 a,b;vec3 n;if(!frond(a,b,al,n,v,-.35))discard;sh=sunSee(vP+n*.004+uSunD*.007,.007);l=leafLight(a,b,n,v,uSunD,sh,1.);l*=mix(1.,.55,a.b*.8);}
 float s=l.x+l.y*.95,k=l.z*1.35*(.45+.75*vB.y)/(.22+.9*vB.y);oC=vec4(pow(clamp(s,0.,1.),.4),pow(clamp(k,0.,1.),.3333),1.,al);}`;
 const FS_DEP=VAR+'out vec4 o;void main(){if(vB.z<.5&&texture(uFa,vA.xy,-.5).a<mix(.42,1.5,vA.w))discard;o=vec4(1.);}';
 const depthTex=(w,h,f)=>{const g=gl,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,f||g.DEPTH_COMPONENT16,w,h);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
  const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);return{t,fb,w,h,bind(){g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,w,h);g.colorMask(true,true,true,true);g.depthMask(true);g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.clear(g.DEPTH_BUFFER_BIT);}};};
 // looks from the side of the sun on a box of the half sizes w, h, d round c; x: which way of the land lies along the picture
 const sunView=(c,w,h,d,x)=>{const zz=ISUN,xx=V.norm(V.sub(x,V.mul(zz,V.dot(x,zz)))),yy=V.cross(zz,xx),view=M.invRigid(M.basis(xx,yy,zz,V.mad(c,zz,d+1))),vp=M.mul(M.ortho(w,h,.5,2*d+2),view),m=M.mul([.5,0,0,0,0,.5,0,0,0,0,.5,0,.5,.5,.5,1],vp);return{vp,m,eye:V.mad(c,zz,d+400)};};
 const GO={uOf:[0,0,0],uOfP:[0,0,0],uWi:[0,0,0]};
 function init(){if(S)return S;S={};const g=gl,tx=sheet();S.fa=tx[0];S.fb=tx[1];
  // fronds in the order of their rank, the trunk first: a tree far away draws only the first part of them
  S.k=models().map(({v,I})=>{I.sort((a,b)=>a[0]-b[0]);const n=[.41,.70,1.1].map(r=>{const k=I.findIndex(t=>t[0]>r);return(k<0?I.length:k)*3;}),m={vao:g.createVertexArray(),n,nv:v.length/ST};g.bindVertexArray(m.vao);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);[[4,0],[4,4],[4,8],[3,12]].forEach(([c,o],l)=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,c,g.FLOAT,false,ST*4,o*4);});
   m.ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,m.ib);for(let i=0;i<4;i++){g.enableVertexAttribArray(4+i);g.vertexAttribPointer(4+i,4,g.FLOAT,false,64,i*16);g.vertexAttribDivisor(4+i,1);}const e=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(I.flatMap(t=>t.slice(1))),g.STATIC_DRAW);g.bindVertexArray(null);return m;});
  S.pd=new Prog('fwdep',FS_DEP,VS);S.pb=new Prog('fwbake',FS_BAKE,VS);S.day=new Prog('fwday',FS_DAY_(),VS);return S;}
 // draws [kind][detail] -> rows of 16 numbers, the near ones first
 const rows=(B,p,each)=>{for(let l=2;l>=0;l--)S.k.forEach((m,i)=>{const d=B[i][l];if(!d||!d.length)return;if(each)each(i);gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,m.n[l],gl.UNSIGNED_INT,0,d.length/16);});gl.bindVertexArray(null);};
 // ---- the pictures of the far trees (as I_trees.webp in 36_train.js: 12 cells, from the side and from above)
 let AT=null;function atlas(){if(AT)return AT;const g=gl,keep=[g.getParameter(g.VIEWPORT),g.getParameter(g.DRAW_FRAMEBUFFER_BINDING),[g.DEPTH_TEST,g.BLEND,g.SAMPLE_ALPHA_TO_COVERAGE].map(q=>[q,g.isEnabled(q)])];init();const cw=192,ch=320,w=cw*12,h=ch*2,rt=new RT(w,h,1,{fmt:g.RGBA8,ms:4,depth:true,mips:true}),dm=depthTex(640,640),one=k=>{const B=S.k.map(()=>[[],[],[]]);B[k][2]=[0,0,0,1, .3,1,0,0, 1,k*1.7+.4,0,1, 0,0,1,0];return B;},
   // one small volume that lets everything through
   full=g.createTexture();g.bindTexture(g.TEXTURE_3D,full);g.texStorage3D(g.TEXTURE_3D,1,g.RGBA8,1,1,1);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,1,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,0,255,255]));g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_3D,g.TEXTURE_MAG_FILTER,g.NEAREST);
  rt.bind([0,0,0,0]);
  for(let k=0;k<12;k++){const B=one(k),sv=sunView([0,.5,0],.62,.62,.75,[1,0,0]);dm.bind();S.pd.use({...GO,uVP:sv.vp,uPVP:sv.vp,uEye:sv.eye,uLod:[1e8,2e8,1e8,2e8],uFa:S.fa});rows(B);
   rt.bind();g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.depthMask(true);g.disable(g.CULL_FACE);g.enable(g.SAMPLE_ALPHA_TO_COVERAGE);
   for(let r=0;r<2;r++){/* the sun stands a little to the right behind the trees, as she meets most of them */const el=rad(r?44:9),ah=Math.atan2(ISUN[0],-ISUN[2])-rad(28),d=[sin(ah)*cos(el),-sin(el),-cos(ah)*cos(el)],z=V.mul(d,-1),x=V.norm(V.cross([0,1,0],z)),y=V.cross(z,x),view=M.invRigid(M.basis(x,y,z,V.mad([0,.5,0],z,3))),vp=M.mul(M.ortho(.30375,-.54,.5,6),view);   // head down, as the old picture lies
     g.viewport(k*cw,r*ch,cw,ch);S.pb.use({...GO,uVP:vp,uPVP:vp,uEye:V.mul(z,30),uBv:z,uLod:[1e8,2e8,1e8,2e8],uFa:S.fa,uFb:S.fb,uSunD:ISUN,uSunT:dm.t,uSunM:sv.m,uAirT:full,uAirO:[0,0,0],uAirS:[1,1,1]});rows(B);}
   g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);}
  rt.resolve();g.bindTexture(g.TEXTURE_2D,rt.tex[0]);g.generateMipmap(g.TEXTURE_2D);
  // colour without the cover, running out over the edges
  const o=new RT(w,h,1,{fmt:g.RGBA8,mips:true});o.bind([0,0,0,0]);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);fsq(new Prog('fwout',`in vec2 uv;uniform sampler2D uC;out vec4 o;void main(){vec2 c=vec2(${w}.,${h}.),q=uv;vec4 s=textureLod(uC,q,0.);vec3 k=s.rgb;float a=s.a;vec2 e=vec2(12.,2.),lo=floor(q*e)/e,hi=lo+1./e;for(int i=1;i<6&&a<.98;i++){vec2 m=exp2(float(i))*.5/c;vec4 t=textureLod(uC,clamp(q,lo+m,hi-m),float(i));k+=t.rgb*(1.-a);a+=t.a*(1.-a);}o=vec4(k.rg/max(a,.02),s.a,1.);}`),{uC:rt.tex[0]});
  g.bindTexture(g.TEXTURE_2D,o.tex[0]);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAX_LEVEL,6);const ea=g.getExtension('EXT_texture_filter_anisotropic');if(ea)g.texParameterf(g.TEXTURE_2D,ea.TEXTURE_MAX_ANISOTROPY_EXT,2);g.deleteTexture(dm.t);g.deleteFramebuffer(dm.fb);rt.alloc(2,2);g.bindFramebuffer(g.FRAMEBUFFER,keep[1]);g.viewport(...keep[0]);for(const[q,on]of keep[2])on?g.enable(q):g.disable(q);return AT=o.tex[0];}
 // ---- the light between the trees round her way
 const sigma=(q,y,r)=>{const k=q[4],u=(y-q[1])/q[3],b=q[10];if(u>1)return 0;const t=b>.001?.07+(u-b)*.93/(1-b):u,R=wide(k,clamp(t,.0,1))*q[3]*q[8];if(t<.05)return 0;const e=r/max(R,.1);return e>1.12?0:(k>11?.24:k>6&&k<11?.42:k===5?.20:.46)*sstep(1.12,.72,e);};
 let LV=null;function volume(){if(LV)return LV;const s=1.5,X0=-14,Y0=-50,Z0=-282,nx=156,ny=28,nz=138,n=nx*ny*nz,D=new Float32Array(n),at=(i,j,k)=>(k*ny+j)*nx+i;
  for(const q of CANOPY.wood().list){const x=q[0],z=q[2],R=min(9,q[3]*q[8]*KIND[q[4]].r*1.2);if(x<X0-R||x>X0+nx*s+R||z<Z0-R||z>Z0+nz*s+R)continue;const i0=max(0,floor((x-R-X0)/s)),i1=min(nx-1,floor((x+R-X0)/s)),k0=max(0,floor((z-R-Z0)/s)),k1=min(nz-1,floor((z+R-Z0)/s)),j0=max(0,floor((q[1]-Y0)/s)),j1=min(ny-1,floor((q[1]+q[3]-Y0)/s));for(let k=k0;k<=k1;k++)for(let i=i0;i<=i1;i++){const r=Math.hypot(X0+(i+.5)*s-x,Z0+(k+.5)*s-z);for(let j=j0;j<=j1;j++)D[at(i,j,k)]+=sigma(q,Y0+(j+.5)*s,r);}}
  // ground: nothing comes through it
  const sweep=(d,E,T,L)=>{/* towards d lies the light. One step goes a whole layer further along the largest part of d */const a=[abs(d[0]),abs(d[1]),abs(d[2])],m=a[1]>=a[0]&&a[1]>=a[2]?1:a[0]>=a[2]?0:2,N=[nx,ny,nz],str=[1,nx,nx*ny],sg=d[m]>0?1:-1,p=(m+1)%3,q=(m+2)%3,dp=d[p]/a[m],dq=d[q]/a[m],len=s/a[m],Np=N[p],Nq=N[q],sm=str[m],sp=str[p],sq=str[q];
   for(let l=0;l<N[m];l++){const c=sg>0?N[m]-1-l:l;for(let v=0;v<Nq;v++)for(let u=0;u<Np;u++){const o=c*sm+u*sp+v*sq;if(l===0){T[o]=1;if(L)L[o]=0;continue;}let fu=u+dp,fv=v+dq;if(fu<0||fv<0||fu>Np-1||fv>Nq-1){fu=clamp(fu,0,Np-1.001);fv=clamp(fv,0,Nq-1.001);}const i=min(fu|0,Np-2),j=min(fv|0,Nq-2),x=fu-i,y=fv-j,b=(c+sg)*sm+i*sp+j*sq,w0=(1-x)*(1-y),w1=x*(1-y),w2=(1-x)*y,w3=x*y,dn=.5*D[o]+.5*(D[b]*w0+D[b+sp]*w1+D[b+sq]*w2+D[b+sp+sq]*w3),t=exp(-dn*len);T[o]=(T[b]*w0+T[b+sp]*w1+T[b+sq]*w2+T[b+sp+sq]*w3)*t;
     if(L){const e=E[b]*w0+E[b+sp]*w1+E[b+sq]*w2+E[b+sp+sq]*w3;L[o]=(L[b]*w0+L[b+sp]*w1+L[b+sq]*w2+L[b+sp+sq]*w3)*t+(1-t)*e;}}}};
  const SU=new Float32Array(n),T=new Float32Array(n),L=new Float32Array(n),K=new Float32Array(n),G=new Float32Array(n);sweep(ISUN,null,SU,null);
  const dirs=[[0,1,0,1.3]];for(let i=0;i<6;i++){const a=i/6*TAU+.3;dirs.push([cos(a)*.64,.77,sin(a)*.64,1]);}for(let i=0;i<7;i++){const a=i/7*TAU;dirs.push([cos(a)*.93,.36,sin(a)*.93,.55]);}let ws=0;for(const d of dirs){const u=V.norm(d);sweep(u,SU,T,L);const w=d[3];ws+=w;for(let i=0;i<n;i++){K[i]+=w*T[i];G[i]+=w*L[i];}}
  const o=new Uint8Array(n*4),b=v=>Math.round(255*sqrt(clamp(v,0,1)));for(let i=0;i<n;i++){o[i*4]=b(K[i]/ws);o[i*4+1]=b(G[i]/ws*1.6);o[i*4+2]=b(SU[i]);o[i*4+3]=b(D[i]);}
  const g=gl,t=g.createTexture();g.bindTexture(g.TEXTURE_3D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texStorage3D(g.TEXTURE_3D,1,g.RGBA8,nx,ny,nz);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,nx,ny,nz,g.RGBA,g.UNSIGNED_BYTE,o);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_R,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_3D,a,b);
  return LV={t,O:[X0,Y0,Z0],I:[1/(nx*s),1/(ny*s),1/(nz*s)],
   // the same numbers for the light on her: [sky, light through leaves, sun]
   at(p){const f=[(p[0]-X0)/s-.5,(p[1]-Y0)/s-.5,(p[2]-Z0)/s-.5].map((v,i)=>clamp(v,0,[nx,ny,nz][i]-1.001)),i=f.map(Math.floor),r=[0,0,0];for(let c=0;c<8;c++){const a=c&1,b=c>>1&1,e=c>>2,w=(a?f[0]-i[0]:1-f[0]+i[0])*(b?f[1]-i[1]:1-f[1]+i[1])*(e?f[2]-i[2]:1-f[2]+i[2]),q=at(i[0]+a,i[1]+b,i[2]+e)*4;for(let k=0;k<3;k++)r[k]+=w*(o[q+k]/255)**2;}return r;}};}
 let SH=null;function sun(){if(SH)return SH;init();const g=gl,t=CANOPY.track(),a=[t.X[6][0],0,t.X[6][1]],b=CANOPY.door().p,x=V.norm([b[0]-a[0],0,b[2]-a[2]]),c=[(a[0]+b[0])/2+x[0]*4,-32,(a[2]+b[2])/2+x[2]*4],W2=V.len(V.sub([b[0],0,b[2]],a))/2+34,v=sunView(c,W2,44,46,x),dm=depthTex(4096,2048),vp=g.getParameter(g.VIEWPORT),B=S.k.map(()=>[[],[],[]]);let n=0;
  for(const q of S.list){const p=M.pt(v.m,[q[0],q[1]+q[3]*.6,q[2]]);if(p[0]<-.03||p[0]>1.03||p[1]<-.08||p[1]>1.08)continue;const d=q.gap;B[q[4]][d>40?0:d>20?1:2].push(...q.row);n++;}
  dm.bind();S.pd.use({...GO,uVP:v.vp,uPVP:v.vp,uEye:v.eye,uLod:[1e8,2e8,1e8,2e8],uFa:S.fa});rows(B);OLDWOOD.depth([B[12],B[13],B[14]],{...GO,uVP:v.vp,uPVP:v.vp,uEye:v.eye,uLod:[1e8,2e8,1e8,2e8],uKs:1});g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(...vp);return SH={t:dm.t,m:v.m,n};}
 return{wide,KIND,atlas,volume,models,
  init(){if(S&&S.list)return S;init();const t=CANOPY.track(),P=[];for(let i=0;i<=t.N;i+=2)P.push([t.X[i][0],t.X[i][1],t.Y[i],i]);
   // the trees that ever come close to her, with the picture in which she passes and how much they bend then
   S.list=CANOPY.wood().list.filter(q=>CANOPY.tall(q[0],q[2])>0);for(const q of S.list){let d=1e9,k=0;P.forEach((p,i)=>{const e=(p[0]-q[0])**2+(p[1]-q[2])**2;if(e<d){d=e;k=i;}});d=sqrt(d);q.gap=d;const p=P[k],o=P[min(k+1,P.length-1)],m=P[max(k-1,0)],h=Math.hypot(o[0]-m[0],o[1]-m[1])||1,R=wide(q[4],.55)*q[3]*q[8],a=.62*exp(-max(0,d-R)/2.4)*sstep(-9,2,p[2]-(q[1]+q[3]*.55))*sstep(.2,1.2,t.sp(CANOPY.A+p[3])),sd=((q[0]-p[0])*(o[1]-m[1])-(q[2]-p[1])*(o[0]-m[0]))/h>0?-1:1,dir=[(o[0]-m[0])/h,(o[1]-m[1])/h],T=q[1]+q[3];
    q.row=[q[0],q[1],q[2],q[3],q[5],q[6],q[7],q[9],q[8],q.turn??hash1(floor(q[0]*9.1)+floor(q[2]*7.3)*3.7)*TAU,q[10],T,CANOPY.A+p[3]+4,a,dir[0]*.75-dir[1]*.65*sd,dir[1]*.75+dir[0]*.65*sd];}
   sun();volume();return S;},
  // the trees within r metres of the eye e that the camera can see
  pick(e,vis,r){const B=this.init().k.map(()=>[[],[],[]]);const L=[];for(const q of S.list){const dx=q[0]-e[0],dz=q[2]-e[2];if(dx*dx+dz*dz>r*r)continue;if(!vis([q[0],q[1]+q[3]*.5,q[2]],q[3]*.62))continue;L.push([Math.hypot(dx,q[1]+q[3]*.55-e[1],dz)*(q.young?2.2:1),q]);}L.sort((a,b)=>a[0]-b[0]);for(const[l,q]of L)B[q[4]][l>44?0:l>27?1:2].push(...q.row);return B;},
  light(){const a=sun(),v=volume();return{uSunT:a.t,uSunM:a.m,uAirT:v.t,uAirO:v.O,uAirS:v.I};},
  // p: 'day' (V) or 'glow' (L)
  draw(B,p,U){init();const q=p==='glow'?S.glow||=new Prog('fwglow',WOODEDGE.glow(FS_GLOW_()),VS):S.day;q.use({uKs:1,uOwn:0,...U,...(p==='day'?this.light():{}),...OLDWOOD.tex(),uFa:S.fa,uFb:S.fb});gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);rows(B,q,i=>{q.set('uKd',i===5?0:i<7||i===11?(i===3||i===4?1.6:1):2);if(p==='day')q.set('uOwn',i>11?1:0);});gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);},rows,LIGHT,FLOOR,VS,VAR,FROND,LEAF,get S(){return S;}};})();
// the far trees of the one flight are pictures of the same trees; the short film keeps its own
{const I=SCENES.I;let old=null;Object.defineProperty(I,'atlas',{configurable:true,enumerable:true,get(){return JOURNEY||JX?FIRWOOD.atlas():old;},set(v){old=v;}});}
