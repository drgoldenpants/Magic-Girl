// ---------- the two ends of the country: out of the wood into it, and over the rim of the cliff ----------
// Nothing covers these changes. Both worlds are laid beside each other for good: around the change each of them is drawn with the other one standing in it at its true place, seen by the one camera that flies through both.
// Out of the wood: through the opening between the last trunks one sees the valley itself. At the rim: the meadow of the country ends at the edge of the coast (34d_coast.js), and beyond the grass lie its sea, ships and rocks.
LINKDEF['L>W']={...LINKDEF['L>C1'],hold:12};
LINKDEF['W>D']={type:'rim',inn:46,out:60,hold:12,pose:26};
const COASTW={h:6,
 // the camera x pictures from the change, in the country, and the place of the coast in it
 geo(){if(this.g)return this.g;const h=this.h,B=COUNTRY.B-.01,a=COASTP.a,ypr=w=>[Math.atan2(-w[8],w[10]),Math.asin(clamp(-w[9],-1,1)),Math.atan2(w[1],w[5])],keep=[CAMX,CAMO,SWING,COUNTRY.view,COASTP.view];CAMX=CAMO=SWING=null;COUNTRY.view=COASTP.view=null;
  const W0=COUNTRY.cam(B).w,W1=COUNTRY.cam(B-1).w,Dm=f=>{const c=COASTP.cam(f);return[...c.w.slice(0,12),...c.p,1];},D0=Dm(a),D1=Dm(a+1),a0=ypr(W0),d0=ypr(D0),turn=M.ry(-(a0[0]-d0[0])),v0=[12,13,14].map(k=>W0[k]-W1[k]),v1=M.dir(turn,[12,13,14].map(k=>D1[k]-D0[k])),n=2*h,p0=W0.slice(12,15),p1=p0.map((v,k)=>v+(v0[k]+v1[k])/2*n),o=M.dir(turn,D0.slice(12,15)),T=M.mul(M.tr(p1[0]-o[0],p1[1]-o[1],p1[2]-o[2]),turn);
  [CAMX,CAMO,SWING,COUNTRY.view,COASTP.view]=keep;const e0=[a0[1],a0[2]],e1=[d0[1],d0[2]],b=ypr(W1),c=ypr(D1),H=(p,m,q,r,t)=>{const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p+(t3-2*t2+t)*m*n+(-2*t3+3*t2)*q+(t3-t2)*r*n;};
  return this.g={T,Ti:M.invRigid(T),hold:x=>{const t=(x+h)/n,A=k=>k?H(a0[k],a0[k]-b[k],d0[k],c[k]-d0[k],t):H(a0[0],a0[0]-b[0],a0[0],c[0]-d0[0],t),m=M.mul(M.ry(-A(0)),M.mul(M.rx(A(1)),M.rz(A(2)))).slice();[0,1,2].forEach(k=>m[12+k]=H(p0[k],v0[k],p1[k],v1[k],t));return m;}};},
 cam(x){const G=this.geo(),h=this.h,k=[COUNTRY.view,COASTP.view];COUNTRY.view=COASTP.view=null;let m;if(x<=-h)m=COUNTRY.cam(COUNTRY.B-.01+x+h).w;else if(x<h)m=G.hold(x);else{const c=COASTP.cam(COASTP.a+x-h);m=M.mul(G.T,[...c.w.slice(0,12),...c.p,1]);}[COUNTRY.view,COASTP.view]=k;return m;},
 F(x){const h=this.h,k=COASTP.view;COASTP.view=null;const F=x<-h?TRACKS.hills.F:mix(TRACKS.hills.F,COASTP.cam(COASTP.a+max(x-h,0)).F,sstep(-h,h,x));COASTP.view=k;return F;},
 // place (x,z) of the country in the coast: nearest edge {u, w inland} and the height of its land there
 near(x,z){const p=M.pt(this.geo().Ti,[x,0,z]),q=COASTJ.near(p[0],-p[2]);q.y=()=>COASTJ.land(p[0],-p[2],q.u,max(q.w,0))+this.geo().T[13];return q;}};
// a picture of one world without her, finished in its own light
const JSAME={rt:{},
 world(k,f,name){const keep=[JX,CAMX,CAMO,SWING,JOURNEY,AIR,JLIGHT.k];JX=CAMX=CAMO=SWING=AIR=null;JOURNEY=1;JONLY=1;const S=SCENES[k],out=S.frame(f,f/FPS,k),g={...out.grade,tone:toneAt(f,k)};const t=this.rt[name]||=new RT(OW,OH);finishFrame(out.rt,{...g,vig:0,grain:0,bloom:0,sharp:0,ca:0},0,t.fb);JONLY=0;[JX,CAMX,CAMO,SWING,JOURNEY,AIR,JLIGHT.k]=keep;return{tex:t.tex[0],g};},
 inv(g,name){const k='i'+name;if(this.rt[k])return this.rt[k];if(Object.prototype.hasOwnProperty.call(gl,'drawArrays'))return POST.black;const t=this.rt[k]=tex2D(256,1,gl.RGBA16F);gradeInv({...GRADE0,...g},t);return t;},
 // the sky over the coast: the very sky of the country, to the end of the coast: no cloud is exchanged for another
 sky(f){const D_=SCENES.D,K=COUNTRYSCENE;if(!K.skt||Object.prototype.hasOwnProperty.call(gl,'drawArrays'))return D_.pano.tex;/* a scene run without drawing (peekScene) must not fill the tables */const g=COASTW.geo(),a=Math.atan2(-g.T[8],g.T[10])*180/PI,W_=1536,H_=540,rt=this.rt.sky||=new RT(W_,H_,1,{mips:true});
  const p=this.ps||=new Prog('jsky',G_D+`in vec2 uv;uniform sampler2D uSky,uIk,uId,uIe;uniform float uA,uW;out vec4 o;`+FS_CSK.slice(FS_CSK.indexOf('// the painted sky is'),FS_CSK.indexOf('layout(location=0)out vec4 oC;'))+`
vec3 iv(sampler2D t,vec3 c){c=c*(255./256.)+.5/256.;return vec3(texture(t,vec2(c.r,.5)).r,texture(t,vec2(c.g,.5)).g,texture(t,vec2(c.b,.5)).b);}
void main(){float az=(uv.x*2.-1.)*112.+uA,el=-4.+78.*uv.y;vec3 t=min(skyT(az,el)*255.,vec3(247.));vec3 c=D(t.r,t.g,t.b);if(el>-.5){float m=cloudy(t/255.);if(m>.01){float h=.55+el*.045,k=.6*cloudy(skyT(az-h*.45,min(el+h,37.5)))+.4*cloudy(skyT(az-h*1.1,min(el+h*2.4,37.5)));c*=mix(vec3(1.),mix(vec3(1.10,1.07,1.01),vec3(.56,.67,.84),smoothstep(.20,.85,k)),m*smoothstep(-.5,2.5,el));}}
 c=mix(c,D(58.,136.,216.),smoothstep(30.,46.,el));vec3 lo=vec3(0.),hi=vec3(1.);for(int i=0;i<15;i++){vec3 m=(lo+hi)*.5,g=step(iv(uIk,m),c);lo=mix(lo,m,g);hi=mix(m,hi,g);}vec3 e=(lo+hi)*.5;e=mix(iv(uId,e),iv(uIe,e),uW);o=vec4(min(e,vec3(1.12)+.06*max(e-1.12,0.)),1.);}   /* the last bit of white would need many times the light, and the glow would spread it over the picture */`);
  const ik=this.inv({...K.grade,tone:toneAt(2700,'K')},'k'),P=COASTP,i=clamp((f-P.a)/30,0,40),i0=floor(i),
  // the light of the coast changes on the way: a table for every 30th picture, between them the mean, so the sky keeps its own colours
  td=i=>{const s=P.pose(P.a+i*30),dv=sstep(470,515,s);return this.inv({bloom:.07,th:1.0,vig:mix(.30,.48,dv),con:mix(.08,.14,dv),sat:1.06,...dTone(s),tone:toneAt(P.a,'D')},'d'+i);};
  const t0=td(i0),t1=td(i0+1);   // before the target is bound: a new table is drawn into a target of its own
  rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(p,{uSky:K.skt,uIk:ik,uId:t0,uIe:t1,uA:a,uW:i-i0});gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return rt.tex[0];},
 // the camera in the country x pictures from the change out of the wood: the one that sees the wood
 wood(L){return L.cw||=(()=>{const V=VEILS.leaves,B=journeyFlight(L.j+1),m=x=>{const c=V.pose(x,L);return[...c.r,0,...c.u,0,...c.f.map(v=>-v),0,...c.p,1];},E=m(L.hold/2);const flip=M.sc(1,1,-1),b0=B.w[0],hb=V_n([-b0[8],0,-b0[10]]),sb=[-hb[2],0,hb[0]],to=[sb[0],0,sb[2],0, 0,1,0,0, hb[0],0,hb[2],0, 0,0,0,1],o=M.dir(to,E.slice(12,15)),P=[b0[12]-o[0],b0[13]-o[1],b0[14]-o[2]];
   return x=>{const e=m(x),q=k=>M.dir(to,e.slice(k,k+3)),p=q(12),r=[...q(0),0,...q(4),0,...q(8),0,p[0]+P[0],p[1]+P[1],p[2]+P[2],1];const y=COUNTRYSCENE.fd?COUNTRYSCENE.fd.at(r[12],r[14])+1.1:-1e9;if(r[13]<y)r[13]=y;return r;};})();},
 at(leg,n,l,f){const T=JT();COUNTRY.view=null;COASTP.view=null;this.day=this.veil=null;let G=null;const same=(o,k)=>g=>({...g,vig:mix(g.vig??GRADE0.vig,o.vig??GRADE0.vig,k),bloom:mix(g.bloom??GRADE0.bloom,o.bloom??GRADE0.bloom,k),th:mix(g.th??GRADE0.th,o.th??GRADE0.th,k),ca:mix(g.ca??GRADE0.ca,o.ca??GRADE0.ca,k)});
  for(const j of[leg-1,leg]){const L=LINKS[j];if(!L)continue;const x=n-T.cut[j],h=L.hold/2,id=LEGS[j].id+'>'+LEGS[j+1].id;
   if(id==='L>W'&&x>=-62&&x<=h){const w=this.wood(L),A=COUNTRY.A,F=VEILS.leaves.pose(x,L).F,v=f0=>({f:f0,F,w:d=>w(x+d)});COUNTRY.view=v(A+x-h);const P=this.world('K',A+x-h,'day');this.day=P.tex;COUNTRY.view=leg===j+1?v(f):null;if(leg===j)G=same(P.g,sstep(-44,-10,x));if(G){const q=G;G=g=>({...q(g),bloom:mix(g.bloom??GRADE0.bloom,0,sstep(-60,-30,x))});}else if(leg===j+1)G=same({...COUNTRYSCENE.grade,bloom:0},1);}
   if(id==='L>W'&&leg===j+1&&x>h&&x<70)G=same({...COUNTRYSCENE.grade,bloom:0},sstep(70,h,x));
   if(id==='W>D'&&x>=-60&&x<=200){if(leg===j+1)G=same({...COUNTRYSCENE.grade,bloom:0,th:2.2},sstep(200,60,x));else G=same({...COUNTRYSCENE.grade,bloom:0},sstep(-60,-30,x));const F=COASTW.F(x),c=d=>COASTW.cam(x+d),Ti=COASTW.geo().Ti,a=COASTP.a,h_=COASTW.h;
    if(x>=-46&&x<46){const fd=a+x-h_;COASTP.view={f:fd,F,w:d=>M.mul(Ti,c(d))};const D_=this.world('D',fd,'sea');COASTP.view=null;const gK={...COUNTRYSCENE.grade,tone:toneAt(2700,'K')},be={tex:D_.tex,inv:this.inv(gK,'k'),k:sstep(-46,-22,x)};
     if(leg===j)COUNTRY.view={f,F,w:c,beyond:be};
     else{const fk=min(COUNTRY.B+x+h_,2985);COUNTRY.view={f:fk,F,w:c,beyond:{...be,k:1}};const P=this.world('K',fk,'rim');COUNTRY.view=null;const p=this.p||=new Prog('jsame','in vec2 uv;uniform sampler2D uC;uniform float uK;out vec4 o;void main(){o=vec4(texture(uC,uv).rgb*uK,uK);}'),t=this.rt.v||=new RT(OW,OH);t.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(p,{uC:P.tex,uK:sstep(46,30,x)});this.veil={tex:t.tex};}}
    }}
  return G;}};
const V_n=v=>V.norm(v);
