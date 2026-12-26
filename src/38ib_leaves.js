// ---------- the trees and bushes of the farm (leg T and the farm by night): crowns that grow branch by branch towards the light, and twigs with single leaves ----------
//  LEAFS.sheet()                      twigs with leaves, eight side by side: 0-2 lime, 3-4 oak, 5-6 hawthorn and hazel, 7 the same with blossoms.
//                                     red, green: how a leaf is turned; blue: how light it is (veins, the shade of the leaves over it); alpha: leaf or air. All times the cover, so that it can be averaged
//  LEAFS.tree(G,x,z,H,W,det)          a leaf tree, H high, W half as wide      LEAFS.bush(G,x,z,h,w,det)      G: what GLADE.grow() gives (38i_glade.js)
const LEAFS=(()=>{let TX=null;
 // ---- the sheet: every leaf is one quad in its own place, painted from below upwards
 const VS_P=`#version 300 es
layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;layout(location=3)in vec4 iR;out vec2 vQ;out vec4 vK;flat out vec4 vR;flat out vec2 vT;
// iP: cell, place (cell 1.30 wide, 1.94 high, foot of the twig at 0,0) and angle | iQ: length, kind, tone, bend | iR: turn (2), fold, chance
void main(){float L=iQ.x,w=iQ.y>2.5?(iQ.y>3.5?.62:.05):.62;vec2 q=vec2(aB.x*.5+.5,aB.y*w);if(iQ.y>3.5)q.x=aB.x*.62;else q.x=mix(-.06,1.06,q.x);vQ=q;vec2 p=q*L;p.y+=iQ.w*p.x*p.x/L;float c=cos(iP.w),s=sin(iP.w);vT=vec2(c,s);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y)+iP.yz;vK=vec4(iQ.yzw,L);vR=iR;
 gl_Position=vec4((iP.x+clamp(p.x/1.30+.5,0.,1.))/8.*2.-1.,(p.y+.62)/1.94*2.-1.,0.,1.);}`;
 const FS_P=G_NOISE+`in vec2 vQ;in vec4 vK;flat in vec4 vR;flat in vec2 vT;out vec4 o;
void main(){float k=vK.x,x=clamp(vQ.x,0.,1.),y=abs(vQ.y),e,v=0.,tone=vK.y;vec2 t=vR.xy;float fw=max(fwidth(vQ.x),fwidth(vQ.y));
 if(k<.5){// lime: heart-shaped, drawn out to a point, with small teeth
  float w=.43*pow(sin(3.1416*pow(clamp(x*.985+.004,0.,1.),.62)),.72)*(1.-.18*x);w+=.013*(abs(fract(x*15.)-.5)-.25)*step(.05,x);e=max(y-w,max(-vQ.x,vQ.x-1.));float sv=abs(fract((x-y*.62)*6.5)-.5);v=.8*smoothstep(.10,.02,sv)*step(y,w*.93);}
 else if(k<1.5){// oak: round lobes
  float w=.30*pow(sin(3.1416*pow(clamp(x*.97+.02,0.,1.),1.18)),.62)*(1.+.30*cos(x*25.5+.6));e=max(y-w,max(-vQ.x,vQ.x-1.));float sv=abs(fract((x-y*.85)*4.06+.40)-.5);v=.8*smoothstep(.10,.02,sv)*step(y,w*.9);}
 else if(k<2.5){// hazel, hawthorn: small and round with teeth
  float w=.40*pow(sin(3.1416*pow(clamp(x*.98+.01,0.,1.),.92)),.60);w+=.022*(abs(fract(x*9.)-.5)-.25);e=max(y-w,max(-vQ.x,vQ.x-1.));v=.6*smoothstep(.12,.02,abs(fract((x-y*.7)*5.)-.5))*step(y,w*.9);}
 else if(k<3.5){e=max(y-.030*(1.-.5*x),max(-vQ.x,vQ.x-1.));}                    // a twig
 else{float r=length(vQ),a=atan(vQ.y,vQ.x),R=.46+.10*cos(a*5.+vR.w*6.);e=r-R*.95;v=smoothstep(.16,.10,r)*2.;t=.35*vec2(cos(a),sin(a))*r;}   // a blossom
 float h=clamp(.5-e/max(fw,1e-4),0.,1.);if(h<=0.)discard;
 if(k<2.5){float mid=smoothstep(.030,.008,y);t+=vR.z*sign(vQ.y)*vec2(0.,1.)*(.65+.5*y/.4);tone*=(.80+.24*x)*(1.+.26*mid+.10*v)-.10*smoothstep(.10,.0,x);tone*=.93+.14*n2(vQ*vec2(9.,14.)+vR.w*50.);tone*=1.-.35*smoothstep(-.04,.0,e)*.5;}
 if(k>3.5)tone=v>1.?.35:.98-.25*smoothstep(.46,.1,length(vQ));
 // the turn is kept in the axes of the sheet
 t=vec2(vT.x*t.x-vT.y*t.y,vT.y*t.x+vT.x*t.y);o=vec4(clamp(t*.5+.5,0.,1.),clamp(tone,0.,1.),h);if(k>2.5&&k<3.5)o.b=.10+.06*vR.w;o.rgb*=h;}`;
 // a twig with side twigs; the leaves stand in turn along them and hang a little
 const spray=(R,c,k,o)=>{const T=[],L=[],q=(a,b)=>a+(b-a)*R(),n=o.n,bend=q(-.18,.18),way=t=>[bend*t*t+.03*sin(t*9+c),-.60+1.72*t*o.h];
  const tw=(x,y,a,l)=>T.push([c,x,y,a, l,3,.30,0, 0,0,0,R()]),leaf=(x,y,a,s=1)=>{const l=o.l*q(.74,1.16)*s,X=x+cos(a)*l,Y=y+sin(a)*l;if(abs(X)>.635||Y>1.30||Y<-.61)return;L.push([c,x,y,a, l,k,q(.62,1),q(-.35,.35), q(-.85,.85),q(-.85,.85),q(.12,.55),R()]);};
  for(let i=0;i<5;i++){const a=way(i/5),b=way((i+1)/5);tw(a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1])*1.04);}
  for(let j=0;j<n;j++){const t=.10+.84*(j+.5)/n,s=j%2?1:-1,[x,y]=way(t),a=PI/2-s*q(.55,1.20),l=(.60-.30*t)*q(.75,1.1)*o.w;tw(x,y,a,l);const m=Math.max(2,Math.round(l/(o.l*o.gap)));for(let i=0;i<m;i++){const u=(i+.8)/m,w=i%2?1:-1;leaf(x+cos(a)*l*u,y+sin(a)*l*u-.03*u*u,a+w*q(.35,1.15)-.25*Math.sign(cos(a))*o.hang*q(.2,1));}leaf(x+cos(a)*l,y+sin(a)*l-.03,a+q(-.4,.4)-.2*Math.sign(cos(a))*o.hang);leaf(x,y,PI/2+s*q(.2,1.2));}
  leaf(...way(.99),PI/2+q(-.3,.3),1.05);leaf(...way(.95),PI/2+q(.5,1.));leaf(...way(.93),PI/2-q(.5,1.));
  for(let i=L.length-1;i>0;i--){const j=floor(R()*(i+1));[L[i],L[j]]=[L[j],L[i]];}
  // what lies under others has less light
  L.forEach((l,i)=>{l[6]*=.52+.48*Math.pow((i+1)/L.length,.75);});
  if(o.bl)for(let i=0;i<o.bl;i++){const[x,y]=way(q(.25,1)),s=q(.10,.15);L.push([c,x+q(-.36,.36),y+q(-.1,.12),R()*6.28, s,4,1,0, 0,0,0,R()]);}
  return[...T,...L].flat();};
 const sheet=()=>{if(TX)return TX;const R=rng(8181),I=[];for(let c=0;c<3;c++)I.push(...spray(R,c,0,{n:9,l:.255,w:1,h:1,gap:.62,hang:1}));for(let c=3;c<5;c++)I.push(...spray(R,c,1,{n:9,l:.275,w:.95,h:1,gap:.55,hang:.3}));
  for(let c=5;c<8;c++)I.push(...spray(R,c,2,{n:12,l:.165,w:1,h:1.02,gap:.62,hang:.3,bl:c===7?13:0}));
  const vp=gl.getParameter(gl.VIEWPORT),fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),on=[gl.DEPTH_TEST,gl.CULL_FACE,gl.BLEND].map(k=>[k,gl.isEnabled(k)]);on.forEach(([k])=>gl.disable(k));
  const rt=new RT(3072,576,1,{mips:true,fmt:gl.RGBA8}),p=new Prog('leafsheet',FS_P,VS_P);rt.bind([0,0,0,0]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);p.use({});new Mesh([-1,-1,1,-1,-1,1,1,1],[2],[0,1,2,2,1,3],I,[4,4,4]).draw();gl.disable(gl.BLEND);gl.bindVertexArray(null);
  gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,2);RT.all=RT.all.filter(q=>q.deref()&&q.deref()!==rt);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...vp);on.forEach(([k,v])=>v&&gl.enable(k));return TX=rt.tex[0];};
 // ---- growing: every place that wants leaves draws the nearest twig a step towards itself until it is reached
 const wood=(seeds,A,step,kill,R)=>{const N=seeds.map(s=>({p:s.p,up:s.up,k:0})),near=A.map(()=>[1e9,-1]);let from=0,live=A.map((_,i)=>i);
  for(let it=0;it<70&&live.length;it++){for(const i of live){const a=A[i],q=near[i];for(let j=from;j<N.length;j++){const p=N[j].p,d=(p[0]-a[0])**2+(p[1]-a[1])**2+(p[2]-a[2])**2;if(d<q[0]){q[0]=d;q[1]=j;}}}
   from=N.length;live=live.filter(i=>near[i][0]>kill*kill);const pull=new Map();for(const i of live){const j=near[i][1],p=N[j].p,a=A[i],d=Math.sqrt(near[i][0]);let s=pull.get(j);if(!s)pull.set(j,s=[0,0,0,0]);s[0]+=(a[0]-p[0])/d;s[1]+=(a[1]-p[1])/d;s[2]+=(a[2]-p[2])/d;s[3]++;}
   for(const[j,s]of pull){const q=N[j];if(q.k>3)continue;const b=q.up>=0?V.norm(V.sub(q.p,N[q.up].p)):[0,1,0];const d=V.norm([s[0]/s[3]+b[0]*.45+(R()-.5)*.38,s[1]/s[3]+b[1]*.45+(R()-.5)*.38,s[2]/s[3]+b[2]*.45+(R()-.5)*.38]);q.k++;N.push({p:V.mad(q.p,d,step),up:j,k:0});}
   if(N.length===from)break;}
  return N;};
 // branches as tubes; thickness: what hangs on a place, added up
 const tubes=(G,N,tip,thin,fat,rt)=>{const W=N.map(()=>0),K=N.map(()=>[]);for(let i=N.length-1;i>=0;i--){if(!K[i].length)W[i]=tip**2.35;if(N[i].up>=0){W[N[i].up]+=W[i];K[N[i].up].push(i);}}
  const r=W.map(w=>w**(1/2.35)),k=rt?rt/r[0]:1;for(let i=0;i<r.length;i++)r[i]=max(tip,r[i]*mix(1,k,clamp((r[i]-tip)/(r[0]-tip+1e-6),0,1)));
  const go=(i,first)=>{const C=[];if(first>=0)C.push(first);let j=i;while(j>=0){C.push(j);const c=K[j];if(!c.length)break;let m=c[0];for(const q of c)if(W[q]>W[m])m=q;for(const q of c)if(q!==m&&r[q]>thin)go(q,j);j=r[m]>thin*.7?m:-1;}
   if(C.length<2)return;const P=C.map((c,a)=>a&&a<C.length-1?V.add(V.mul(N[c].p,.5),V.mul(V.add(N[C[a-1]].p,N[C[a+1]].p),.25)):N[c].p),Q=C.map((c,a)=>a===0&&first>=0?r[C[1]]:r[c]*(fat&&a===0&&first<0?fat:1));G.tubeV(P,Q,Q[0]>.10?12:Q[0]>.05?8:Q[0]>.02?5:4,C.map(c=>1-sstep(.012,.13,r[c])));};
  for(let i=0;i<N.length;i++)if(N[i].up<0)go(i,-1);return{r,K};};
 // how much of the sky a spray sees: the leaves in its way are counted in a grid
 const open=(L,o0,cell)=>{const M=new Map(),key=(a,b,c)=>(a+512)*1048576+(b+512)*1024+c+512,S=[];for(let i=o0;i<L.length;i+=13)S.push(i);for(const i of S){const k=key(floor(L[i]/cell),floor(L[i+1]/cell),floor(L[i+2]/cell));M.set(k,(M.get(k)||0)+L[i+3]**2/cell/cell);}
  const D=[[0,1,0,1.5],[.7,.7,0,1],[-.7,.7,0,1],[0,.7,.7,1],[0,.7,-.7,1],[.95,.2,.2,.5],[-.95,.2,-.2,.5],[.2,.2,-.95,.5],[-.2,.2,.95,.5]];for(const i of S){let v=0,w=0;for(const[a,b,c,q]of D){let s=0;for(let k=1;k<7;k++)s+=M.get(key(floor((L[i]+a*k*cell)/cell),floor((L[i+1]+b*k*cell)/cell),floor((L[i+2]+c*k*cell)/cell)))||0;v+=q*Math.exp(-s*.42);w+=q;}L[i+7]=floor(L[i+7])+clamp(v/w,0,.99)*.999;}};
 const card=(L,p,l,d,cell,n,tone,sun)=>L.push(...p,l,...d,cell+.5,...n,clamp(tone,0,1),sun);
 function tree(G,x,z,H,W,det){const{R,g,L}=G,y0=TAKEOFF.ground(x,z),fork=H*mix(.20,.30,R()),lean=[g()*.03*H,g()*.03*H],m=[x+lean[0],y0+H*.62,z+lean[1]],tone=.22+.50*R(),sun=.88+.24*R(),near=det>1.2,oakish=R()<.45,cells=oakish?[3,4]:[0,1,2],A=[],nc=Math.round(mix(17,24,R())),ph=R()*TAU;
  // where leaves want to be: clumps on a round crown, broad in the middle, with air between them
  for(let i=0;i<nc;i++){const e=mix(-.62,.98,(i+.5)/nc),a=ph+i*2.39996+g()*.25,s=Math.sqrt(1-e*e)*(e<0?1.02:1),q=mix(.58,.98,R()),c=[m[0]+cos(a)*s*W*q,m[1]+e*H*.375*mix(.86,1.02,R()),m[2]+sin(a)*s*W*q],r=W*mix(.19,.36,R()),k=Math.round((near?30:det>.8?18:10)*(r/W/.3));for(let j=0;j<k;j++){const d=V.norm([g(),g()*.8+.1,g()]),u=Math.cbrt(R());A.push([c[0]+d[0]*r*u,max(y0+H*.19,c[1]+d[1]*r*.72*u),c[2]+d[2]*r*u]);}}
  for(let i=0;i<nc*1.4;i++){const d=V.norm([g(),g(),g()]),u=Math.cbrt(R())*.8;A.push([m[0]+d[0]*W*u,max(y0+H*.24,m[1]+d[1]*H*.34*u),m[2]+d[2]*W*u]);}
  const st=near?.24:det>.8?.32:.46,tr=H*.036+.035,seeds=[],nt=6;for(let i=0;i<=nt;i++){const t=i/nt;seeds.push({p:[x+lean[0]*t*t*.55+g()*.02*H*.06*i,y0-.15+(fork+.15)*t,z+lean[1]*t*t*.55+g()*.02*H*.06*i],up:i-1});}
  const N=wood(seeds,A,st,st*1.15,R),{r,K}=tubes(G,N,.0065,near?.011:.020,1.75,tr);
  for(let k=0;k<6;k++){const a=k/6*TAU+R()*.8,l=mix(1.7,2.5,R());G.tube([[x+cos(a)*tr*.55,y0+.34,z+sin(a)*tr*.55],[x+cos(a+.1)*tr*1.12,y0+.10,z+sin(a+.1)*tr*1.12],[x+cos(a+.2)*tr*(l*.5+.6),y0+.015,z+sin(a+.2)*tr*(l*.5+.6)],[x+cos(a+.35)*tr*l,y0-.05,z+sin(a+.35)*tr*l]],tr*.42,tr*.07,7);}
  const o0=L.length,sz=near?.37:det>.8?.45:.64,per=near?4.6:det>.8?3.1:2.2;
  for(let i=nt+1;i<N.length;i++){if(r[i]>.021&&K[i].length)continue;const q=N[i],b=V.norm(V.sub(q.p,N[q.up].p)),tipk=K[i].length?.62:1.35,nk=per*tipk,kk=floor(nk)+(R()<nk%1?1:0),out=V.norm([(q.p[0]-m[0])/W,(q.p[1]-m[1])/(H*.38)+.15,(q.p[2]-m[2])/W]);
   for(let k=0;k<kk;k++){const d=V.norm([b[0]*.55+out[0]*.35+g()*.55,b[1]*.55+out[1]*.35+g()*.45+.05,b[2]*.55+out[2]*.35+g()*.55]),p=V.add(q.p,[g()*st*.35,g()*st*.3,g()*st*.35]),n=V.norm([out[0]*.8+d[0]*.5+g()*.25,out[1]*.8+d[1]*.4+.25+g()*.25,out[2]*.8+d[2]*.5+g()*.25]);card(L,p,sz*mix(.74,1.24,R()),d,cells[floor(R()*cells.length*.9999)],n,tone+(R()-.5)*.5,sun*mix(.75,1.2,R()));}}
  open(L,o0,W*.17);}
 // a bush: many stems from one foot, a lumpy dome with shoots that stand out of it
 function bush(G,x,z,h,w,det){const{R,g,L}=G,y0=TAKEOFF.ground(x,z),A=[],nc=6+floor(w*6),ph=R()*TAU,tone=.18+.55*R(),near=det>1,bl=R()<.42;for(let i=0;i<nc;i++){const a=ph+i*2.39996,u=Math.sqrt((i+.3)/nc)*.80,c=[x+cos(a)*w*u,y0+h*mix(.45,.86,R())*(1-.42*u*u),z+sin(a)*w*u],r=w*mix(.24,.38,R());for(let j=0;j<(near?20:12);j++){const d=V.norm([g(),g()*.7,g()]),q=Math.cbrt(R());A.push([c[0]+d[0]*r*q,max(y0+.06,c[1]+d[1]*r*.7*q),c[2]+d[2]*r*q]);}}
  const seeds=[];for(let i=0;i<7;i++){const a=ph+i/7*TAU;seeds.push({p:[x+cos(a)*w*.16,y0-.03,z+sin(a)*w*.16],up:-1});}
  const st=near?.13:.18,N=wood(seeds,A,st,st*1.2,R),{r,K}=tubes(G,N,.0032,near?.0060:.012,1.1,0),o0=L.length,sz=near?.185:.25,per=near?2.9:2.2,m=[x,y0+h*.25,z];
  for(let i=7;i<N.length;i++){const q=N[i],b=q.up>=0?V.norm(V.sub(q.p,N[q.up].p)):[0,1,0],end=!K[i].length,nk=per*(end?1.4:.75),kk=floor(nk)+(R()<nk%1?1:0),out=V.norm([(q.p[0]-m[0])/w,(q.p[1]-m[1])/h+.1,(q.p[2]-m[2])/w]);
   for(let k=0;k<kk;k++){const d=V.norm([b[0]*.5+out[0]*.4+g()*.5,b[1]*.5+out[1]*.4+.22+g()*.4,b[2]*.5+out[2]*.4+g()*.5]),p=V.add(q.p,[g()*st*.4,g()*st*.35,g()*st*.4]),n=V.norm([out[0]*.8+d[0]*.5+g()*.25,out[1]*.8+d[1]*.4+.25+g()*.2,out[2]*.8+d[2]*.5+g()*.25]);card(L,p,sz*mix(.72,1.3,R())*(end&&R()<.10?1.45:1),d,bl&&R()<.13&&out[1]>-.1?7:5+floor(R()*1.999),n,tone+(R()-.5)*.45,mix(.75,1.2,R()));}}
  open(L,o0,w*.20);}
 return{sheet,tree,bush};})();
