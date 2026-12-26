// ---------- the city: trees. Trunks with limbs, branches and twigs grown by rule; the leaves are painted once into an atlas (single leaves on twigs, with their tilt, veins and
// the shade they throw on each other) and hung on small cards round the ends of the twigs. How deep a card sits in the crown (from the sky, from the lamps below) is worked out
// when the tree is built, so that crowns are dark inside, bluish on top and lit by the lamps from below, with light shining through the leaves. They move a little in the wind.
// With distance a crown goes over to fewer, larger cards one by one: the near, the middle and the far mesh are the same crown where they take over from each other. ----------
const CTREE=(()=>{
// ---- the atlas: 4 x 4 fields. Red, green: tilt of the leaf; blue: how light; alpha: leaf or air
const CELL=256,PAINT=`in vec2 uv;uniform vec4 uL[96];uniform int uN;layout(location=0)out vec4 o;
void main(){vec2 p=uv*2.-1.;float px=2./${CELL}.;vec3 c=vec3(.5,.5,.45);float a=0.;
 for(int i=0;i<uN;i++){vec4 A=uL[2*i],B=uL[2*i+1];vec2 d=vec2(cos(A.z),sin(A.z)),q=p-A.xy;q=vec2(dot(q,d),dot(q,vec2(-d.y,d.x)))/A.w;if(q.x<-.35||q.x>1.35||abs(q.y)>.95)continue;
  float fw=px/A.w,x=clamp(q.x,0.,1.),y=abs(q.y),e,v=0.,f=0.;int k=int(B.x+.5);
  if(k==0)e=max(y-B.z*(1.-.65*x),max(-q.x,q.x-1.));                                                            // a stalk
  else if(k==1){e=y-(.80*pow(x,.62)*pow(1.-x,.92)+.016*abs(fract(x*10.)-.5));e=max(e,max(-q.x,q.x-1.));v=max(1.-smoothstep(.006,.006+fw*1.3,y),.55*(1.-smoothstep(.03,.03+fw*7.,abs(fract((q.x-y*.75)*6.5)-.5)))*step(y,.3));f=.30;}   // a leaf drawn out to a point, with veins
  else if(k==2){vec2 g=q-vec2(.14,0.);float r=length(g),t=abs(atan(g.y,g.x)),R=.24;R=max(R,.86*(1.-pow(t/.62,1.15)));R=max(R,.70*(1.-pow(abs(t-.92)/.50,1.15)));R=max(R,.46*(1.-pow(abs(t-1.80)/.48,1.1)));e=(r-R)*.62;e=min(e,max(y-.012,max(-q.x,q.x-.3)));v=1.-smoothstep(.007,.007+fw*1.4,min(y,min(abs(dot(g,vec2(-.796,.605))),abs(dot(vec2(g.x,-g.y),vec2(-.796,.605))))));f=.22;}   // a leaf with five lobes
  else if(k==3)e=max(y-.0105/A.w*(1.-.5*x),max(-q.x,q.x-1.));                                                   // a needle
  else if(k==4){float wd=.34*pow(x+.02,.45)*pow(1.-x,.70),u=(q.x-y*1.25)*7.5+.25*step(0.,q.y),t=abs(fract(u)-.5)/7.5;e=max(min(y-.030*(1.-.6*x),max(t*.62-.026,y-wd)),max(-q.x,q.x-1.));v=.7*(1.-smoothstep(.12,.12+fw*20.,abs(fract((q.x+y)*22.)-.5)));f=.30;}   // a flat spray of a cypress: a rib with short scaly side twigs
  else if(k==5){e=y-.44*pow(x,.55)*pow(1.-x,.55);e=max(e,max(-q.x,q.x-1.));v=1.-smoothstep(.008,.008+fw*1.4,y);f=.26;}   // a small oval leaf
  else{float r=length(q),t=atan(q.y,q.x);e=(r-(.26+.24*abs(cos(t*2.5+B.w*7.))))*.8;v=1.-smoothstep(.05,.10,r);}  // a blossom
  float h=clamp(.5-e/fw,0.,1.),sh=1.-smoothstep(-.03,.15,(e+.02)*A.w);c.b*=1.-.42*sh*(1.-h);
  if(h>0.){vec2 tl=(k==0||k==6?vec2(0.):B.zw)+vec2(-d.y,d.x)*sign(q.y)*f;float tone=B.y*(k==0?1.:k==6?1.-.45*v:(.86+.22*x)*(1.+.28*v));c=mix(c,vec3(tl*.5+.5,tone),h);a=max(a,h);}}
 o=vec4(c,a);}`;
let leaves=null;
function paint(){if(leaves)return leaves;const R=rng(7707),N=4*CELL,rt=new RT(N,N,1,{fmt:gl.RGBA8,mips:true}),pr=new Prog('cleaf_paint',PAINT),q=(a,b)=>a+(b-a)*R();
 const tilt=()=>[q(-.55,.55),q(-.55,.55)],shuffle=L=>{for(let i=L.length-1;i>0;i--){const j=R()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]];}return L;};
 // a twig with side twigs, leaves in turn on both sides and one at every end
 const spray=(k,len,twigs,per)=>{const st=[],L=[],bend=q(-.25,.25),main=t=>[bend*t*t*.9,-1+1.62*t];for(let i=0;i<4;i++){const a=main(i/4),b=main((i+1)/4);st.push([a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0]),Math.hypot(b[0]-a[0],b[1]-a[1]),0,.16,.05,0]);}
  const leaf=(x,y,a,s=1)=>{const l=len*q(.78,1.15)*s;if(abs(x)+l*.5>1.05||abs(x+cos(a)*l)>.97||abs(y+sin(a)*l)>.97)return;L.push([x,y,a,l,k,q(.52,.98),...tilt()]);};
  for(let j=0;j<twigs;j++){const t=.16+.80*(j+.5)/twigs,s=j%2?1:-1,[x,y]=main(t),a=PI/2-s*q(.65,1.15),l=(.86-.42*t)*q(.8,1.05);st.push([x,y,a,l,0,.15,.030,0]);for(let i=0;i<per;i++){const u=(i+1)/(per+.2),w=i%2?1:-1;leaf(x+cos(a)*l*u*.86,y+sin(a)*l*u*.86,a+w*q(.45,1.05));}leaf(x+cos(a)*l*.92,y+sin(a)*l*.92,a+q(-.3,.3));}
  leaf(...main(.96),PI/2+q(-.3,.3),1.1);return[...st,...shuffle(L)].slice(0,48);};
 const cells=[];for(let i=0;i<4;i++)cells.push(spray(1,.46,8,3));for(let i=0;i<2;i++)cells.push(spray(2,.62,6,2));for(let i=0;i<2;i++)cells.push(spray(5,.40,8,3));
 for(let i=0;i<2;i++){const L=[];for(const[x,y,a0,n]of[[-.05,-.45,PI/2,18],[-.42,-.28,PI*.74,14],[.38,-.22,PI*.27,14]])for(let j=0;j<n;j++){const a=a0+((j+.5)/n-.5)*2.5+q(-.1,.1);L.push([x,y,a,q(.52,.72),3,q(.45,1),...tilt()]);}cells.push([[-.05,-1,PI/2,.6,0,.18,.05,0],...shuffle(L)].slice(0,48));}
 for(let i=0;i<2;i++){const L=[];for(let j=0;j<46;j++){const y=q(-.98,.30),w=.74*Math.sqrt(max(0,1-((y+.35)/1.1)**2)),x=q(-w,w);L.push([x*.9,y,PI/2-x*.55+q(-.34,.34),q(.40,.62),4,q(.42,1),...tilt()]);}cells.push(shuffle(L));}
 cells.push(spray(2,.50,7,3));{const L=[];for(let j=0;j<44;j++){const a=R()*7,r=.86*Math.sqrt(R());L.push([cos(a)*r,sin(a)*r*.9,R()*7,q(.26,.36),6,q(.70,1),0,R()]);}cells.push(L);}cells.push(spray(5,.30,8,4));cells.push(spray(1,.36,8,4));
 const vp=gl.getParameter(gl.VIEWPORT),on=[gl.DEPTH_TEST,gl.CULL_FACE,gl.BLEND].map(k=>[k,gl.isEnabled(k)]);on.forEach(([k])=>gl.disable(k));rt.bind([.5,.5,.45,0]);
 cells.forEach((L,i)=>{const U=new Float32Array(384);L.forEach((l,j)=>U.set(l,j*8));gl.viewport((i%4)*CELL,(i>>2)*CELL,CELL,CELL);fsq(pr,{uL:U,uN:L.length});});
 gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,7);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(...vp);on.forEach(([k,v])=>v&&gl.enable(k));return leaves=rt;}
// ---- meshes. Vertex: middle of the card (or place on the bark), way out of the crown (or normal), corner of the card, [atlas u, v, chance, kind], [open to the sky, open to the lamps, how freely it moves, order in which it goes with distance]
// kinds: 0 bark, 1 broad leaves, 2 needles and scales, 3 leaflets of a palm, 4 trunk of a palm, 5 dark core of a cypress, 6 blossoms, 7 oranges
const G=()=>({v:[],I:[]}),vert=(g,p,n,c,t,o)=>{g.v.push(...p,...n,...c,...t,...o);return g.v.length/17-1;},Z=[0,0,0];
const limb=(g,pts,rs,n,k=0,sway=0)=>{let base=null,len=0;for(let i=0;i<pts.length;i++){const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],d=V.norm(V.sub(b,a)),x=V.norm(V.cross(abs(d[1])<.95?[0,1,0]:[1,0,0],d)),y=V.cross(d,x);if(i)len+=V.len(V.sub(pts[i],pts[i-1]));
  const ring=[];for(let j=0;j<=n;j++){const t=j/n*2*PI,nr=V.add(V.mul(x,cos(t)),V.mul(y,sin(t)));ring.push(vert(g,V.add(pts[i],V.mul(nr,rs[i])),nr,Z,[j/n,len,0,k],[1,1,sway*i/(pts.length-1),0]));}
  if(base)for(let j=0;j<n;j++)g.I.push(base[j],base[j+1],ring[j+1],base[j],ring[j+1],ring[j]);base=ring;}};
const ball=R=>{const u=R()*2-1,a=R()*2*PI,q=Math.sqrt(1-u*u);return[cos(a)*q,u,sin(a)*q];};
// a card c = {p middle, n way it faces, up way its twig points, w h half sizes, out, cell, kind, ch, sky, low, sway, ord}
const card=(g,c)=>{const x=V.norm(V.cross(c.up,c.n)),y=V.norm(V.cross(c.n,x)),o=g.v.length/17,u0=(c.cell%4)/4,v0=(c.cell>>2)/4,m=.004;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])vert(g,c.p,c.out,V.add(V.mul(x,a*c.w),V.mul(y,b*c.h)),[u0+(a<0?m:.25-m),v0+(b<0?m:.25-m),c.ch,c.kind],[c.sky,c.low,c.sway,c.ord]);g.I.push(o,o+1,o+2,o,o+2,o+3);};
// how much light reaches a place in the crown: the way through the balls of leaves towards the sky and towards the lamps
const UP=[[0,1,0],[.8,.6,0],[-.8,.6,0],[0,.6,.8],[0,.6,-.8]].map(V.norm),DN=[[0,-1,0],[.85,-.5,0],[-.85,-.5,0],[0,-.5,.85],[0,-.5,-.85]].map(V.norm);
const open=(p,B,k,D)=>{let s=0;for(const d of D){let l=0;for(const b of B){const q=V.sub([b[0],b[1],b[2]],p),t=V.dot(q,d),h=b[3]*b[3]-V.dot(q,q)+t*t;if(h>0){const w=Math.sqrt(h);l+=max(0,t+w)-max(0,t-w);}}s+=Math.exp(-l*k);}return s/D.length;};
// the three meshes of a crown: all cards; the first third with trunk and limbs; the first tenth
const SHARE=[1,.36,.13],three=(bark,cards,R)=>{for(let i=cards.length-1;i>0;i--){const j=R()*(i+1)|0;[cards[i],cards[j]]=[cards[j],cards[i]];}cards.forEach((c,i)=>c.ord=i/cards.length*.94);
 return[0,1,2].map(l=>{const g=G();bark(g,l);for(const c of cards)if(c.ord<SHARE[l]+.005)card(g,c);return g;});};
// ---- a broad tree: trunk, limbs, branches, twigs; o: height of the fork, radius of the trunk, limbs, their length, how steep, how much the crown is pressed flat, cards at every end of a twig
const broad=(R,o)=>{const L=[],tips=[],q=(a,b)=>a+(b-a)*R();
 const grow=(p,d,len,r,lv,az)=>{const n=lv?3:5,pts=[p],rs=[lv?r:r*1.75];let c=p,v=d;for(let i=1;i<=n;i++){const j=ball(R);v=V.norm([v[0]+j[0]*(lv?.22:.05),v[1]+j[1]*(lv?.16:.0)+(lv?o.lift||.10:0),v[2]+j[2]*(lv?.22:.05)]);c=V.mad(c,v,len/n);if(o.flat&&c[1]>o.flat)c[1]=mix(c[1],o.flat,.75);pts.push(c);rs.push(r*(1-(lv?.62:.30)*i/n));}L.push([pts,rs,lv]);
  if(lv===3){tips.push([...c,v]);return;}const N=lv===0?o.limbs:lv===1?o.b1||4:o.b2||4;for(let j=0;j<N;j++){const t=lv===0?mix(.80,1,j/max(1,N-1)):mix(.42,1,(j+q(.2,.8))/N),i=min(n-1,floor(t*n)),e=V.mix(pts[i],pts[i+1],t*n-i),a=az+j*2.39996+q(-.35,.35),s=lv===0?mix(o.steep||.95,.28,j/(N-1)*(o.top==null?1:o.top)):q(.55,1.0),w=pts[i+1],dr=V.norm(V.sub(w,pts[i])),x=V.norm(V.cross(abs(dr[1])<.9?[0,1,0]:[1,0,0],dr)),y=V.cross(dr,x);
    const nd=V.norm(V.add(V.mul(dr,cos(s)),V.add(V.mul(x,sin(s)*cos(a)),V.mul(y,sin(s)*sin(a)))));grow(e,nd,o.len*[1,1,.60,.38][lv+1]*q(.85,1.15)*(lv===0&&j===N-1?.9:1),r*[.62,.52,.50][lv],lv+1,a);}};
 grow([0,0,0],[0,1,0],o.fork,o.r,0,R()*7);const B=tips.map(t=>[t[0],t[1],t[2],o.ball]),mid=B.reduce((a,b)=>V.add(a,b),[0,0,0]).map(v=>v/B.length),cards=[];mid[1]-=o.low||.5;
 for(const t of tips){const m=[t[0],t[1],t[2]];for(let i=0;i<o.per;i++){const b=ball(R),p=V.mad(m,b,o.ball*.80*Math.cbrt(R())),out=V.norm(V.add(V.norm(V.sub(p,mid)),V.mul(b,.45))),j=ball(R),n=V.norm([out[0]*.55+j[0]*.75,.50+out[1]*.45+j[1]*.6,out[2]*.55+j[2]*.75]),up=V.norm([out[0]+t[3][0]*.6+j[2]*.4,(o.droop??-.25)+j[1]*.25,out[2]+t[3][2]*.6+j[0]*.4]),s=o.size*q(.82,1.18);
   cards.push({p,n,up,w:s,h:s*(o.tall||1),out,cell:o.cells[R()*o.cells.length|0],kind:o.kind||1,ch:R(),sky:open(p,B,o.dens,UP),low:open(p,B,o.dens*.75,DN),sway:1});}}
 for(let i=0;i<(o.fruit||0);i++){const t=tips[R()*tips.length|0],b=ball(R),p=V.mad([t[0],t[1]-.06,t[2]],b,o.ball*.9);cards.push({p,n:V.norm([b[0],.6,b[2]]),up:[0,1,.01],w:o.fr,h:o.fr,out:b,cell:13,kind:7,ch:.4,sky:open(p,B,o.dens,UP),low:open(p,B,o.dens,DN),sway:.6});}
 return three((g,l)=>{for(const[p,r,lv]of L)if(lv<=(l?l<2?1:0:3)){const e=l?[5,3,3,3][lv]:[9,6,4,3][lv],P=l&&lv?[p[0],p[p.length-1]]:p,W=l&&lv?[r[0],r[r.length-1]]:r;limb(g,P,W,e,0,lv/3);}},cards,R);};
// ---- a slim cypress: a dark core and round it scaly sprays that point upwards, so close that nothing shows through
const cypress=R=>{const H=6.9,rad=t=>.60*Math.pow(min(1,t*5.5+.12),.7)*Math.pow(max(0,1-t),.62)*(1+.07*sin(t*23)+.05*sin(t*41+1)),cards=[],q=(a,b)=>a+(b-a)*R();
 for(let i=0;i<560;i++){const t=1-Math.pow(1-(i+R())/560,.72)*1,y=.28+H*t*.97,a=i*2.39996+q(-.3,.3),r=rad(t)*(1+.10*sin(a*3+t*17))*q(.80,1.04),d=[cos(a),0,sin(a)],p=[d[0]*r,y,d[2]*r],n=V.norm([d[0]+q(-.35,.35),.22,d[2]+q(-.35,.35)]);
  cards.push({p,n,up:V.norm([d[0]*.24+q(-.12,.12),1,d[2]*.24+q(-.12,.12)]),w:.17*q(.85,1.2)*(1-.45*t),h:.34*q(.85,1.2)*(1-.30*t),out:V.norm([d[0],.30,d[2]]),cell:10+(R()*2|0),kind:2,ch:R()*.55,sky:.30+.70*t,low:mix(.95,.55,t)*q(.75,1),sway:.35+.5*t});}
 return three((g,l)=>{const n=l?5:9,m=l?5:12,P=[],W=[];for(let i=0;i<=m;i++){const t=i/m;P.push([0,.22+H*t*.95,0]);W.push(max(.012,rad(t)*.86));}limb(g,[[0,0,0],[0,.4,0]],[.085,.07],l?3:6,0);limb(g,P,W,n,5,.4);},cards,R);};
// ---- a palm: ringed trunk that leans a little, three rounds of fronds (young ones upright, old ones hanging), leaflets on both sides of the rib that sag towards their tips
const palm=R=>[0,1,2].map(l=>{const S=rng(911),g=G(),P=[],rs=[],m=[12,4,2][l],q=(a,b)=>a+(b-a)*S();for(let i=0;i<=m;i++){const t=i/m;P.push([.55*t*t,7.7*t,0]);rs.push((.25-.10*t)*(1+(i===0?.45:0))+(t>.93?.05:0));}limb(g,P,rs,[11,5,4][l],4,.6);
 const hd=[.55,7.78,0],nf=30,ns=[12,5,3][l];for(let k=0;k<nf;k++){const a=k*2.39996+q(-.12,.12),u=k/(nf-1),el=mix(1.32,-.55,Math.pow(u,.85))+q(-.10,.10),L=mix(2.5,3.5,min(1,u*2.2))*q(.92,1.08),dir=[cos(a),0,sin(a)],side=[-sin(a),0,cos(a)],sag=mix(.75,1.5,u),ch=S(),o=g.v.length/17,pts=[];
  // the rib: starts at its angle and bends down under its weight
  let p=hd.slice(),an=el;const N=24;for(let i=0;i<=N;i++){pts.push([p.slice(),an]);an=el-sag*Math.pow(i/N,1.5)*1.15;p=V.add(p,[dir[0]*cos(an)*L/N,sin(an)*L/N,dir[2]*cos(an)*L/N]);}
  for(let i=0;i<=ns;i++){const t=i/ns,[p,an]=pts[Math.round(t*N)],w=.74*Math.pow(sin(PI*(.07+.90*Math.pow(t,.8))),.75),n=V.norm([-dir[0]*sin(an),cos(an),-dir[2]*sin(an)]),v=.30+.55*u;for(const s of[-1,-.55,0,.55,1].filter((_,j)=>!l||j%2===0)){const e=abs(s);vert(g,V.add(p,V.add(V.mul(side,s*w*(1-.22*e*v)),V.mul(n,-w*v*(e*.35+e*e*.45)))),V.norm(V.add(n,V.mul(side,s*.55))),Z,[s,t,ch,3],[mix(1,.42,u),mix(.35,1,u),.6+.6*t,0]);}}
  const c=l?3:5;for(let i=0;i<ns;i++)for(let j=0;j<c-1;j++){const b=o+i*c+j;g.I.push(b,b+1,b+c+1,b,b+c+1,b+c);}}
 return g;});
function models(){const R=rng(4471);return{
 plane:broad(R,{fork:2.45,r:.135,limbs:8,len:1.50,steep:1.12,top:.05,lift:.17,b1:4,b2:4,ball:.50,per:7,size:.285,dens:.25,cells:[0,1,2,3],low:.9}),
 plane2:broad(R,{fork:2.30,r:.125,limbs:7,len:1.72,steep:.98,top:.05,lift:.20,b1:5,b2:3,ball:.52,per:8,size:.300,dens:.25,cells:[4,5,12,0],low:.9}),
 pine:broad(R,{fork:4.3,r:.19,limbs:7,len:1.9,steep:1.12,top:.55,b1:5,b2:4,ball:.46,per:15,size:.44,dens:.10,cells:[8,9],kind:2,flat:6.15,lift:.06,droop:.5,low:1.6}),
 citrus:broad(R,{fork:.78,r:.035,limbs:6,len:.40,steep:1.2,b1:4,b2:3,ball:.155,per:5,size:.115,dens:.9,cells:[6,7],low:.12,fruit:22,fr:.042}),
 cypress:cypress(R),palm:palm(R)};}
// ---- drawing: instances = [place, turn], [scale x y z, share of the cards that are left], [hue, chance, 0, 0]
class Grove{constructor(g,max){this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.STATIC_DRAW);
  [3,3,3,4,4].reduce((o,s,l)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,68,o*4);return o+s;},0);this.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);this.d=new Float32Array(max*12);gl.bufferData(gl.ARRAY_BUFFER,this.d.byteLength,gl.DYNAMIC_DRAW);
  for(let k=0;k<3;k++){const l=5+k;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,k*16);gl.vertexAttribDivisor(l,1);}const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.I),gl.STATIC_DRAW);this.ni=g.I.length;this.max=max;this.n=0;this.rad=0;this.top=0;for(let i=0;i<g.v.length;i+=17){const e=2*Math.hypot(g.v[i+6],g.v[i+7],g.v[i+8]);/* its card, grown for the distance and in the wind */this.rad=Math.max(this.rad,Math.hypot(g.v[i],g.v[i+2])+e);this.top=Math.max(this.top,g.v[i+1]+e);}gl.bindVertexArray(null);}
 add(...a){if(this.n>=this.max||(CHIDE.on&&CHIDE.hid(a[0],a[1]+this.top*a[5],a[2],this.rad*max(a[4],a[6]))))return;this.d.set(a,this.n*12);this.n++;}
 draw(){if(!this.n)return;gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.d,0,this.n*12);gl.drawElementsInstanced(gl.TRIANGLES,this.ni,gl.UNSIGNED_INT,0,this.n);}}
// all light is worked out at the corners of the cards: the sky on top, the lamps from the side they stand on and from below, what comes through from behind, the air in between
const VS=()=>G_D+`uniform sampler2D uMap;uniform vec4 uBox;uniform float uFr_;`.replace('uniform float uFr_;','')+CITYFS.slice(CITYFS.indexOf('vec4 cmap('))+CLITE.GLSL+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec4 aT;layout(location=4)in vec4 aO;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;layout(location=7)in vec4 iC;uniform vec2 uTm;
out vec3 vP,vN,vW,vK,vG,vH;out vec4 vT,vA,vB;out vec3 vR;flat out vec3 vL;flat out vec3 vFar;centroid out float vNow;
vec3 lampsV(vec2 p){return mix(textureLod(uSL,(p-uSB.xy)*uSB.zw,0.).rgb,textureLod(uSC,(p-uSD.xy)*uSD.zw,3.).rgb,slW(p));}
// blossoms by number: bougainvillea, red, pink, white, coral, violet, yellow, lilac; 8: one of each kind side by side
vec3 bloom(float i,float ch){vec3 P[8]=vec3[8](vec3(.60,.055,.27),vec3(.60,.028,.035),vec3(.66,.20,.32),vec3(.60,.57,.52),vec3(.72,.18,.045),vec3(.25,.085,.44),vec3(.72,.46,.045),vec3(.40,.27,.60));int k=int(i+.5);if(k>7)k=int(fract(ch*7.13)*8.);return P[k]*(.82+.36*fract(ch*31.7));}
vec3 yaw(vec3 p){float c=cos(iA.w),s=sin(iA.w);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
// place at time t: the tree leans in the gusts, its twigs move each on their own, the leaves turn on their stalks
vec3 at(vec3 c,vec3 o,float t){float ph=iC.y*6.2832+iA.x*.09+iA.z*.07,a=aO.w*41.+aT.z*6.,h=max(c.y-.8,0.),g=.62+.38*sin(t*.41+iA.z*.045+iA.x*.03);vec3 ax=normalize(vec3(sin(a),.35,cos(a)));
 c.xz+=vec2(sin(t*.83+ph)+.35*sin(t*1.9+ph*2.),cos(t*.71+ph*1.3)+.35*sin(t*2.3+ph))*h*h*.0009*g;c+=vec3(sin(t*1.6+a),.6*sin(t*2.0+a*1.3),cos(t*1.4+a*.7))*.024*aO.z*g;
 o+=cross(ax,o)*(sin(t*3.6+a*3.)+.5*sin(t*5.9+a*5.))*.11*aO.z*g;return yaw((c+o)*iB.xyz)+iA.xyz;}
void main(){int k=int(aT.w+.5);bool leaf=k==1||k==2||k==6||k==7;vec3 o=aC;float q=iB.w;if(leaf){float s=1.-smoothstep(q*.94-.05,q*.94+.002,aO.w);o*=s*pow(1./max(q,.02),k==7?0.:.46);}
 vec3 p=at(aP,o,uTm.x);vP=p;vN=normalize(yaw(aN/max(iB.xyz,vec3(.05))));vT=aT;vA=uVP*vec4(p,1.);vB=uPVP*vec4(at(aP,o,uTm.y),1.);gl_Position=vA;vNow=vA.w;vFar=vec3(vA.w,12.,.5*(vA.w-vA.z));if(leaf&&dot(o,o)<1e-8)gl_Position=vec4(2.,2.,2.,1.);
 vec4 m=cmap(p.xz);float hg=p.y-m.x,sky=aO.x,low=aO.y;vec3 n=vN,v=normalize(uEye-p);vec2 r=n.xz*(leaf?1.5:.5);
 vec3 a=lampsV(p.xz+r),b=lampsV(p.xz-r);float reach=exp(-max(hg-3.3,0.)*.27),under=clamp(.55-.65*n.y,.10,1.);
 vW=a*reach*under*low*2.1+vec3(1.,.70,.42)*smoothstep(.10,.62,m.w)*.17*low*exp(-hg*.045)*(.45+.55*under)+a*slW(p.xz)*max(n.y,0.)*sky*.60;   // the last: the strings of bulbs over the walking street
 vK=(b*.9+a*.5)*reach*low*(leaf?1.35:0.);                                          // through the leaves
 vW+=iC.w*vec3(1.,.76,.50)*(.45+.85*low)*(.80-.22*n.y);vK+=iC.w*vec3(1.,.68,.38)*.60*low;   // on a balcony: the light walls, the rooms behind and the street below
 vG=(clight(n,0.,hg)*1.7+vec3(.040,.052,.080))*(.10+.90*sky*sqrt(sky));
 vH=cair(vec3(0.),p);vR=cair(vec3(1.),p)-vH;
 vH*=mix(vec3(1.),vec3(.34,.46,.62),smoothstep(.05,.22,vH.r));   // the haze over the street glows below the crowns, not before them: from afar they stay green

 float h=fract(iC.x*7.3+aT.z*.35),h2=fract(aT.z*17.3+iC.x*3.1);
 vL=k==1?mix(mix(vec3(.036,.076,.021),vec3(.070,.114,.023),h),vec3(.125,.145,.026),smoothstep(.80,1.,h2)*.7):k==2?mix(vec3(.030,.066,.035),vec3(.066,.104,.038),h)*(aT.y>.5&&aT.x<.5?vec3(4.2,4.0,3.0):vec3(1.)):k==3?mix(vec3(.040,.078,.024),vec3(.085,.105,.032),h*h):k==5?vec3(.006,.014,.008):k==6?bloom(iC.z,aT.z):k==7?vec3(.86,.31,.02):vec3(1.);}`;
const FS=`in vec3 vP,vN,vW,vK,vG,vH,vR;in vec4 vT,vA,vB;flat in vec3 vL;flat in vec3 vFar;centroid in float vNow;uniform sampler2D uLeaf;uniform float uMinA;
void main(){if(vP.y<uClip||leak(vNow,vFar))discard;int k=int(vT.w+.5);vec3 al=vL,c;float cov=1.;
 if(k==0||k==4){vec2 q=vec2(vT.x*14.,vT.y*(k==4?9.:3.));float fw=clamp(max(fwidth(q.x),fwidth(q.y)),0.,1.),a=mix(n2(q),.5,fw),b=mix(n2(q*vec2(1.,.35)+19.),.5,fw);
  al=k==4?vec3(.150,.110,.070)*(.62+.76*a):mix(vec3(.060,.050,.038),vec3(.175,.150,.110),smoothstep(.46,.64,b))*(.6+.8*a);
  if(k==4){float r=fract(vT.y*3.4+a*.15),w=fwidth(vT.y*3.4)+1e-3;al*=1.-.5*mix(smoothstep(.0,.2,r)*(1.-smoothstep(.2,.55,r)),.22,clamp(w*2.,0.,1.));}
  c=al*(vG+vW*1.5);}
 else if(k==5)c=al*(vG+vW);
 else if(k==3){// leaflets on both sides of the rib, running out to their tips
  vec2 p=vT.xy;float fw=max(length(fwidth(p)),1e-3),s=abs(p.x),t=p.y*27.-s*7.,f=fract(t)-.5,w=.40*(1.-s*s*s)+.02,aw=fwidth(t)+1e-3,tn=fract(floor(t)*.618+vT.z+step(0.,p.x)*.31),hit=clamp(.5-(abs(f)-w)/aw,0.,1.)*step(s,.99-.20*step(.6,tn)),rib=1.-smoothstep(.025,.025+fw,s);
  float lod=smoothstep(.45,1.3,aw);cov=mix(max(hit,rib),mix(.62*(1.-.45*s*s),step(vT.z*.7+.12,.72-.4*s*s),.5),lod);tn=mix(tn,.5,lod);al*=(.55+.85*tn)*(1.+.8*rib);
  vec3 v=normalize(uEye-vP);float bk=max(0.,-dot(normalize(vN),v));c=al*(vG*(1.-.3*bk)+vW*(.8+.4*tn)+vec3(1.5,1.3,.5)*vK*(.25+.75*bk));c+=al*vec3(1.2,1.2,.7)*vec3(.03,.05,.09)*bk;}
 else{vec2 px=vT.xy*1024.,dx=dFdx(px),dy=dFdy(px);float l=.5*log2(max(max(dot(dx,dx),dot(dy,dy)),1e-6));vec4 s=texture(uLeaf,vT.xy);
  // every card has its own threshold: near by it cuts out the leaves, far off a card is there as a whole or not at all, as many of them as leaves would cover
  float far=smoothstep(1.,4.5,l),thr=mix(.36+.28*vT.z,.05+.90*vT.z,far),w=mix(clamp(.8*exp2(l),.10,.75),.30,far);cov=clamp((s.a-thr)/w+.5,0.,1.);
  // a card seen edge on goes away rather than show as a line
  vec3 fn=normalize(cross(dFdx(vP),dFdy(vP))),v=normalize(uEye-vP);cov*=smoothstep(.04,.26,abs(dot(fn,v)));
  if(k==7){vec2 e=fract(vT.xy*4.)*2.-1.;float r=dot(e,e);cov=smoothstep(1.,.8,r);vec3 n=normalize(vec3(e,sqrt(max(0.,1.-r))));c=al*(vG*(.5+.7*n.y)+vW*(1.1-.5*n.y)+vK*.4);c+=.10*(vW+vG)*pow(max(0.,n.z*.8+n.y*.6),14.);}
  else{vec2 t=s.rg*2.-1.;float b=s.b;al*=.22+1.45*b*b;al=mix(al,al*vec3(1.55,1.30,.70),smoothstep(.70,1.,b));
   c=al*(vG*(1.+.75*t.y)+vW*(1.+1.0*t.x))+al*vec3(1.75,1.50,.42)*vK*(.62-.62*t.x)*(.35+.65*b);
   if(k==6)c=al*(vG+vW+vK*.6)*(.4+.8*b);
   else c+=(vG*.10+vW*.07)*smoothstep(.45,.80,t.y*.7-t.x*.5)*(1.-far)*b;}}       // wet leaves after the shower
 if(cov<uMinA)discard;o=vec4(max(c*vR+vH,0.),cov);vel=velo(vA,vB);}`;
// how much of the crown is drawn at distance d, and by which mesh
const NEAR=[34,100],MID=[120,330],level=d=>d<110?[0,mix(1,SHARE[1],sstep(NEAR[0],NEAR[1],d))]:d<350?[1,mix(SHARE[1],SHARE[2],sstep(MID[0],MID[1],d))]:[2,SHARE[2]];
let prog=null,T=null;
return{paint,level,kit:{G,vert,limb,ball,card,open,three,Z,UP,DN},init(cap){const M_={...models(),...CPLANT.models()};cap={...cap,...CPLANT.CAP};T={};for(const k in M_)T[k]=M_[k].map((g,l)=>new Grove(g,(cap[k]||[200,600,2500])[l]));this.T=T;prog=new Prog('ctree',CITYFS+CHIDE.LEAK+FS,CITYVS+VS());paint();return this;},
 clear(){for(const k in T)for(const g of T[k])g.n=0;},
 // a tree: kind, place, turn, size, hue, distance; lv: mesh that has to be used (mirror)
 add(k,x,y,z,a,s,hue,ch,d,lv=0,sy=s){const[l,q]=level(d);T[k][max(l,lv)].add(x,y,z,a, s,sy,s,l<lv?SHARE[lv]:q, hue,ch,0,0);},
 // a plant (39b_v_plants.js): scale each way, colour of its blossoms, light of the room behind it
 put(k,x,y,z,a,sx,sy,sz,hue,ch,bloom,room,d,lv=0){const[l,q]=level(d*CPLANT.F),m=max(l,lv);T[k][m].add(x,y,z,a, sx,sy,sz,l<lv?SHARE[lv]:q, hue,ch,bloom,room);},
 draw(X){prog.use({...X.u,uLeaf:leaves.tex[0],uTm:[X.t,X.t-.36/FPS],uMinA:X.pass==='main'?.10:.45});for(const k in T)for(const g of T[k])g.draw();}};})();
