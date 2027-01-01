// ---------- the spell (journey, end of leg E2 and the first pictures of Z): what she does, the light at her hand, the magic circle, the sparks round her ----------
// One clock for all of it: SPELL.now(), pictures of the city's clock (SPELLT in 39g_city_up.js), which runs on past the change into the farm at night. Everything is a pure function of it.
// She sits up, lets go of the stick with her right hand and draws, with an open arm, one slow round in the air: her finger tips leave a line of light. In step with her hand single signs light up in a great circle ahead of her;
// when the line closes, light runs from sign to sign and the whole circle unfolds. She draws the hand back, thrusts it out, the circle flies to the fireworks and their sparks obey (68e_spell_dust.js); then she takes hold of the stick again and bends forward.
const SPELL=(()=>{
 const SIGNS=0; // the owner wants no magic signs: no great circle, no signs flying to it, no closed ring. Her hand's light and sparks alone call the dust of the fireworks
 const T=SPELLT,G=glide5,shR=RIGDATA.shR,A0=-1.2,NR=9;
 const i2=()=>LEGS.findIndex(l=>l.id==='E2'),now=()=>4812+CATNOW-JT().leg[i2()].from,cut=()=>JT().cut[i2()]??1e9;
 // is there anything of it in this picture
 const on=()=>{if(!JOURNEY&&!JX||PRE)return false;const f=now();return f>T.a-10&&f<T.end+110;};
 // how far round her finger tips are at picture f (radians, counter-clockwise as seen from behind; A0: where the line begins, low on the right): slow and even, one round closed at T.c, then on a little
 const pace=f=>sstep(T.b-12,T.b+12,f)*(1-sstep(T.c+1,T.back+2,f)),ang=(()=>{const a=T.b-12,s=[0];for(let i=0;i<4*(T.back+4-a);i++)s.push(s[i]+pace(a+(i+.5)/4));const k=TAU/s[4*(T.c-a)];return f=>{const x=clamp((f-a)*4,0,s.length-1.001),i=floor(x);return A0+k*mix(s[i],s[i+1],x-i);};})();
 // when they pass angle A0+u (0..2 pi)
 const when=u=>{let a=T.b-12,b=T.c+6;for(let i=0;i<30;i++){const m=(a+b)/2;if(ang(m)-A0<u)a=m;else b=m;}return a;};
 // ---- her body. It goes along with the arm: the shoulder opens, she leans to where the hand is, her eyes follow it
 const body=(P,f)=>{const up=G(T.a-8,T.b-4,f)*(1-G(T.grip+4,T.held+14,f)),go=G(T.grip+10,T.held+24,f),w=G(T.a,T.b,f)*(1-G(T.grip,T.held,f)),q=ang(f),circ=w*(1-G(T.c+2,T.back,f)),pull=G(T.c+3,T.back,f)*(1-G(T.back,T.out-2,f)),push=G(T.back,T.out,f)*(1-G(T.grip-8,T.held-4,f));
  const o={...P,lean:mix(mix(P.lean,.50,up),1.0,go)+.10*push-.08*pull};
  o.twist=(P.twist||0)-.10*w+.03*w-.08*circ*cos(q)-.15*push+.16*pull;o.side=(P.side||0)+.045*w+.055*circ*cos(q);o.shrug=(P.shrug||0)+.014*w*(.6+.5*sin(q));o.hroll=(P.hroll||0)-.06*circ*cos(q);
  o.hpitch=o.lean*.62+.10*go;return{o,w,q,circ,pull,push};};
 // the circle her finger tips draw: flat, fixed in her space, turned to the eye behind her: middle, radius, axes to the right and up
 const ring=()=>ring.v||=(()=>{const P=CITY.rider.params(4950),o={...P,lean:.50,side:(P.side||0)+.045,twist:(P.twist||0)-.07,handL:null,handR:null},x=V.norm([1,0,.22]),z=V.norm(V.cross(x,[0,1,.10])),y=V.cross(z,x);return{c:V.add(M.pt(RIG.pose(o)[1],shR),[.221,.170,-.288]),r:.180,x,y,n:V.mul(z,-1)};})();
 const onRing=q=>{const C=ring();return V.add(C.c,V.add(V.mul(C.x,C.r*cos(q)),V.mul(C.y,C.r*sin(q))));};
 // the hand: fingers a little behind its movement, the palm away from her; then back to the shoulder and out to the fireworks, where it stirs their sparks round
 const hand=(P,f,b)=>{const C=ring(),S=M.pt(RIG.pose({...P,handL:null,handR:null})[1],V.add(shR,[0,P.shrug||0,0])),c=cos(b.q),s=sin(b.q),t=onRing(b.q),v=V.mul(V.add(V.mul(C.x,-s),V.mul(C.y,c)),pace(f)),d=V.norm(V.sub(t,S));
  const h=HAND.tips('R',t,V.norm(V.add(V.add(V.mul(d,.85),[0,.34,0]),V.mul(v,-.36))),V.norm(V.add([-.10*c,-.34,-.92],V.mul(v,.14))));
  const u=G(T.c+2,T.back,f),z=G(T.back,T.out,f),ph=.052*(f-T.out);
  const p=V.mix(V.mix(h.p,V.add(S,[.225,.075,-.035]),u),V.add(S,[.150+.024*cos(ph),.200+.024*sin(ph),-.275]),z),a=V.mix(V.mix(h.a,[.22,1,.02],u),[.10+.10*cos(ph),.93,-.38],z),n=V.mix(V.mix(h.b,[-.10,.02,-1],u),[-.04,-.40,-.92],z);return{p,a:V.norm(a),b:V.norm(n)};};
 const POLE=[.75,-.10,.55],pose=(P0,f)=>{if(f<T.a-9||f>T.held+26)return P0;const b=body(P0,f),o=b.o;if(b.w>.002){const g=hand(o,f,b),h=HAND.lift(o,'R',g,b.w,[.13,.02,-.05]);if(h){o.handR={...h,fist:b.w<.20?1:0};o.poleR=V.mix(P0.poleR||POLE,[.60,-.60,.36],b.w);}
   const to=V.mix(V.add(g.p,V.mul(g.a,.1)),[.45,.95,-3],G(T.c,T.out,f)),L=lookAt(o,to,.50*b.w);o.hyaw=L.hyaw;o.hpitch=L.hpitch;}return o;};
 // after she has bent forward she stays so: the bend goes over into the pose of the farm in the link itself
 const pose2=(P0,f)=>f>T.held+24?{...P0,...(({lean,hpitch})=>({lean,hpitch}))(body(P0,f).o)}:pose(P0,f);
 // the simulated sleeve belongs to an arm on the stick. w: how far the arm is up. It is held off the arm (dress), and every point of it follows that part of the arm on which it lies now, not the one for which it was sewn
 // (the long sleeve has slid up over the elbow): else the forearm pulls the cloth of the upper arm through the skin when she bends her elbow (settle)
 const sleeve=w=>({hem:1,hair(){},bow:o=>o,dress(x,R,W){const J=RIGDATA,B=[[J.shR,J.elR,.0440,.0490],[J.elR,J.wrR,.0490,.0400]].map(([a,b,ra,rb])=>{const d=V.sub(b,a);return[a,d,V.dot(d,d),ra,rb];});
  for(let i=0;i<x.length;i+=3){if(R[i]<=0)continue;const k=2*i,s=sstep(.10,.45,1.4*(W[k+2]+W[k+3]+W[k+4]+W[k+5]))*w;if(s<=0)continue;for(const[a,d,dd,ra,rb]of B){const v=[x[i]-a[0],x[i+1]-a[1],x[i+2]-a[2]],u=V.dot(v,d)/dd;if(u<-.12&&a===J.shR)continue;const c=clamp(u,0,1),q=V.mad(v,d,-c),l=V.len(q)+1e-5,m=mix(ra,rb,c);if(l<m){const e=(m-l)/l*s;x[i]+=q[0]*e;x[i+1]+=q[1]*e;x[i+2]+=q[2]*e;}}}},
  settle(D,P,O,f){const F=D.sim.full(f);if(F&&F.nv>D.n0)return;const J=RIGDATA,W=D.W,x=D.tmp,o=D.co,E=J.elR,t=V.norm(V.add(V.norm(V.sub(E,J.shR)),V.norm(V.sub(J.wrR,E)))),B=[O[0],O[1],O[5],O[BONE.elR],O[7]],L=D.armR||=(()=>{const l=[];for(let i=0;i<D.n0;i++)if(D.R0[3*i]>0&&W[6*i+3]+W[6*i+5]>.02)l.push(i);return l;})();
   for(const i of L){const j=3*i,k=6*i,X=x[j],Y=x[j+1],Z=x[j+2],a=W[k+3]+W[k+5],u=sstep(-.065,.050,(X-E[0])*t[0]+(Y-E[1])*t[1]+(Z-E[2])*t[2]),h=1-abs(2*u-1),w5=u<.5?1-h:0,w7=u<.5?0:1-h,G=[W[k],W[k+1],a*w5,a*h,a*w7];let p=0,q=0,r=0;
    for(let b=0;b<5;b++){const g=G[b],m=B[b];if(g>0){p+=g*(m[0]*X+m[4]*Y+m[8]*Z+m[12]);q+=g*(m[1]*X+m[5]*Y+m[9]*Z+m[13]);r+=g*(m[2]*X+m[6]*Y+m[10]*Z+m[14]);}}o[j]+=(p-o[j])*w;o[j+1]+=(q-o[j+1])*w;o[j+2]+=(r-o[j+2])*w;}
   D.S.run(o,3,P);WAVE.bell(D,P,O,f,{w:[0,w],len:.90,rd:.075,air:[0,0,.45]});/* round the arm, in a curve over the elbow (27zz_wave.js) */}});
 const her=(it,f)=>{const p=q=>pose2(CITY.rider.params(q),q);it.P=p(f);it.P0=p(f-.5);const up=G(T.a,T.b-6,f)*(1-G(T.grip+4,T.held,f));if(up>.001&&!(JX&&JX.peek))it.clothx=sleeve(up);
  // the wind of the spell: cloth and hair live faster while it blows; it is one whole round of their loop, so that nothing jumps where it ends
  const g=f+70*sstep(T.a-4,T.IN-10,f),c=CITY.cloth(g);it.f=c.f;it.f0=c.f-.7;it.mix=c.mix||null;
  const cat0=it.cat;it.cat=q=>{const F=f+q-it.f,o=cat0?cat0(q):{},d=G(T.held,T.held+30,F),k=G(T.a+8,T.b,F)*(1-d);o.eR=o.eL=(o.eR||0)-.16*k+.5*d;o.hp=(o.hp||0)+.12*k;o.cr=(o.cr||0)+.35*d;return o;};
  it.puffK=1+.9*G(T.b-9,T.b+26,f)*(1-G(T.held+10,T.held+40,f));};
 CATACT.push((mv,g,it)=>it&&it.puffK?{...mv,puff:(mv.puff||1)*it.puffK}:mv);
 // place of the finger tips in her space
 const tipC=new Map(),tip=f=>{const k=Math.round(f*8);let v=tipC.get(k);if(!v){const F=k/8,P=pose(CITY.rider.params(F),F),h=P.handR;if(h)v=HAND.where('R',h,[.118,.012,.012]);else{const O=RIG.pose(P);v=M.pt(O[BONE.haR],RIGDATA.gcR);}tipC.set(k,v);}return v;};
 // ---- light: gold; how strong at picture f
 const GOLD=[1,.60,.20],glow=f=>G(T.a+8,T.b+8,f)*(1-G(T.grip+4,T.held,f));
 // the great circle: from the first sign to where it has become the ring over the sea. I: light, u: how far out it has flown
 const lit=(()=>{let v;return()=>v||=Array.from({length:NR},(_,i)=>when((i+.5)/NR*TAU)+9);})();
 const sig=f=>f<=T.b||f>T.grip+20?null:{u:G(T.out-7,T.grip+8,f),I:(1-sstep(T.grip-22,T.grip+6,f)),on:lit().reduce((s,a)=>s+sstep(a,a+16,f),0)/NR};
 const sigM=(f,it,cam)=>{const S=sig(f);if(!S)return null;const C=SPELLP.C,dR=V.sub(C,cam.pos),lR=V.len(dR),l=Math.exp(mix(Math.log(9),Math.log(lR),S.u)),am=mix(.298+.014*G(T.c,T.out,f),7/lR,G(T.out-2,T.grip+10,f)),aim=V.norm(V.add(V.mul([cam.w[8],cam.w[9],cam.w[10]],-1),V.add(V.mul([cam.w[4],cam.w[5],cam.w[6]],.055),V.mul([cam.w[0],cam.w[1],cam.w[2]],-.012)))),
  dir=V.norm(V.mix(aim,V.norm(dR),G(T.out-7,T.grip+4,f))),pos=V.mad(cam.pos,dir,l),n=V.norm(V.mix(dir,SPELLP.N,G(T.out,T.grip+8,f))),x=V.norm(V.cross(n,[0,1,0])),y=V.cross(x,n);return{...S,pos,n,x,y,r:am*l,l};};
 // light of the bright disc ahead of her, stronger and stronger until she is gone
 const near=f=>HOLE.glow(f)*(.10+.90*sstep(T.held,HOLE.GULP-4,f));
 const rl=riderLight;riderLight=function(it,L){const had=it.lit,o=rl(it,L);if(had||!it.m||!on()||JLIGHT.k!=='E')return o;const f=now();
  const g=glow(f),z=near(f),S=sig(f),a=[],c=[],put=(p,s,k,w)=>{a.push(...M.pt(it.m,p),s);c.push(...V.mul(k,max(w,0)));},hand_=g>.002;
  // three lamps, each with its hours: at her hand, then the disc on the left; the great circle, then the disc on the right; along her shoulder, then the disc from ahead
  if(f<T.held)put(V.add(tip(min(f,T.held)),[0,.03,-.05]),.05,GOLD,hand_?.34*g*(.95+.05*sin(f*.21))*(1-.80*G(T.c+4,T.out+4,f)):0);else put([-.95,1.15,-1.15],.35,[1,.50,.22],1.0*z*sstep(T.held,T.held+16,f));
  if(f<T.grip+20)put([.12,.75,-1.25],.7,[1,.62,.30],S?(SIGNS?2.0:.7)*(1-.62*G(T.c+4,T.out+4,f))*S.I*(.10+.90*S.on)*sstep(T.b,T.b+20,f):0);else put([1.05,1.25,-1.1],.35,[1,.62,.34],1.1*z*sstep(T.grip+20,T.grip+36,f));
  if(f<T.held)put([.42,1.02,-.42],.16,[1,.56,.20],.62*g*(.35+.65*G(T.b,T.c,f))*(1-.5*G(T.c+4,T.out+4,f)));else put([.1,1.1,-1.8],1.0,[1,.70,.42],1.3*z*sstep(T.held,T.held+16,f));
  o.uPt=a;o.uPtC=c;return o;};
 // ---- the line at her hand (uMode 0) and the great circle (uMode 1: three layers, the farther ones a little deeper)
 const VS_SIG=`#version 300 es
uniform mat4 uVP;uniform vec3 uC,uX,uY,uN;uniform float uR,uP;uniform int uMode;out vec2 vQ;flat out int vL;void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:-1.)*1.32;vQ=q;vL=gl_InstanceID;float k=smoothstep(0.,1.,uP*1.25-.22*float(vL-1)),z=vL==0?0.:(vL==1?.16:.30)*k,s=vL==0?1.:mix(.45,1.,k);gl_Position=uVP*vec4(uC+(uX*q.x+uY*q.y)*uR*s+uN*uR*z,1.);}`;
 const FS_SIG=`in vec2 vQ;flat in int vL;uniform int uMode;uniform float uH,uLk,uP,uI,uT,uPl,uTt,uRn[9];layout(location=0)out vec4 o;const float P2=6.2831853,A0=-1.2;
float h(float n){return fract(sin(n*127.1)*43758.5453);}
float seg(vec2 p,vec2 a,vec2 b){vec2 v=b-a,w=p-a;return length(w-v*clamp(dot(w,v)/max(dot(v,v),1e-5),0.,1.));}
float px;float ln(float d,float w){float e=max(w,px*.75);return exp(-d*d/(e*e))*min(1.,w/e*1.25)+.10*exp(-abs(d)/(w*7.+px));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// an invented sign: three strokes between points of a small grid, a bow and a dot; k: how far it is written
float sign_(vec2 p,float n,float w,float k,float lw){if(k<=0.)return 0.;float d=9.;vec2 a=vec2(floor(h(n)*3.)-1.,floor(h(n+.3)*3.)-1.)*vec2(.26,.36);for(int i=0;i<3;i++){float q=clamp(k*4.-float(i),0.,1.),m=n+float(i)*7.13;if(q<=0.)break;vec2 b=vec2(floor(h(m+1.7)*3.)-1.,floor(h(m+2.9)*3.)-1.)*vec2(.26,.36);if(length(b-a)<.1)b=-a+vec2(.13,0.);d=min(d,seg(p,a,mix(a,b,q)));a=b;}
 vec2 c=vec2(.0,h(n+5.)<.5?.24:-.24),e=p-c;float q=clamp(k*4.-2.5,0.,1.);if(q>0.)d=min(d,abs(length(e)-.13)+9.*step(q*3.2,abs(atan(e.x,e.y))));float dt=length(p-vec2(.0,-c.y*1.5));return ln(d*w,lw)+ln(max(dt-.045,0.)*w,lw)*smoothstep(.75,1.,k);}
// star with n points, chords from point to the m-th next
float star(vec2 q,float n,float m,float R){float a=atan(q.y,q.x),s=P2/n;a=mod(a+s*.5,s)-s*.5;vec2 p=length(q)*vec2(cos(a),abs(sin(a)));float t=3.14159*m/n;vec2 w=p-vec2(R,0.);return abs(w.x*cos(t)+w.y*sin(t));}
void main(){px=max(length(fwidth(vQ)),1e-4);float r=length(vQ);if(r>1.31)discard;float a=atan(vQ.y,vQ.x),I=0.,hot=0.;
 if(uMode==0){ // the line she draws. Light runs along it after her hand, a second thread winds round it
  float s=mod(a-A0,P2)/P2,hd=min(uH,1.),dr=uH>=1.?1.:smoothstep(hd+.001,hd-.006,s)*step(.002,hd),age=max(hd-s,0.),fr=exp(-age*4.5)*(1.-smoothstep(1.02,1.12,uH));
  I=ln(r-1.,.020)*(.62+1.0*fr)+ln(r-1.-.042*sin(a*9.+uTt*3.1)*(.6+.4*sin(a*4.-uTt*1.7)),.008)*.42;
  for(int k=0;k<4;k++){float q=fract(uTt*.42+float(k)*.25),e=abs(s-q*hd);e=min(e,uH>=1.?1.-e:9.)*P2;hot+=exp(-(e*e+(r-1.)*(r-1.))/.0045)*smoothstep(0.,.12,q)*smoothstep(1.,.86,q);}
  float e=abs(mod(s-uPl+.5,1.)-.5)*P2;hot+=1.7*exp(-e*e*3.)*exp(-(r-1.)*(r-1.)/.0016)*smoothstep(0.,.08,uPl)*smoothstep(1.,.85,uPl);I*=dr;hot*=dr;
  vec3 c=mix(vec3(1.,.40,.06),vec3(1.,.68,.30),clamp(I*.5,0.,1.))*I*1.25+vec3(1.,.70,.36)*hot*1.5+vec3(1.,.46,.14)*.035*smoothstep(1.02,.55,r)*hd;o=vec4(c*uI,0.);return;}
 if(vL==0){vec2 q=rot(-uT*.16)*vQ;float b=atan(q.y,q.x),sc=mod(b-A0,P2)/P2*9.,id=floor(sc),f1=fract(sc)-.5,th=abs(f1)*2.,dr=smoothstep(0.,.05,uLk*1.08-th);hot=exp(-abs(uLk*1.08-th)*16.)*step(.001,uLk)*(1.-smoothstep(.86,1.,uLk));
  // the nine signs, each when her hand comes past; it flares as it is finished, then shines calmly
  float tr=uRn[int(id)];if(tr>0.){vec2 u=vec2(f1*P2/9.*.872,r-.872)/.25;float bx=max(abs(u.x),abs(u.y));if(bx<.66){float fl=.90+1.7*exp(-pow((tr-.42)/.26,2.));I+=sign_(u,id*2.7+3.,.25,clamp(tr/.45,0.,1.),.0086)*fl*smoothstep(.66,.46,bx);}float gl=exp(-dot(u,u)*7.);hot+=0.;I+=gl*.16*smoothstep(0.,.25,tr)*(1.+1.6*exp(-pow((tr-.42)/.30,2.)));}
  // then light runs from sign to sign: the lines, two small signs in every gap, the fine marks
  /* first the outer line alone closes round, then the inner ones, last the marks: all at once every piece looked like a small lantern */float d2=smoothstep(0.,.05,(uLk-.50)/.50*1.08-th),d3=smoothstep(0.,.05,(uLk-.60)/.40*1.08-th),d1=smoothstep(0.,.05,min(uLk*1.9,1.)*1.08-th),L=(ln(r-.968,.0034)*.8+ln(r-.768,.0050))*d2;for(int k=0;k<2;k++){float g=f1-(k==0?-.335:.335);vec2 u=vec2(g*P2/9.*.872,r-.872)/.115;float bx=max(abs(u.x),abs(u.y));if(bx<.62)I+=sign_(u,id*5.3+float(k)*17.+40.,.115,clamp(uLk*2.2-1.1,0.,1.),.0036)*.85*smoothstep(.62,.44,bx);}
  float t=b/P2*90.;L+=(abs(fract(t)-.5)*P2/90.<.006+px*.3?1.:0.)*smoothstep(px,.0,abs(r-1.038)-.022*(mod(floor(t),10.)<1.?1.9:1.))*.8*d3+d3*ln(r-1.105,.0024)*.55*smoothstep(.2,.5,abs(fract(b/P2*9.+.7)-.5));L+=ln(r-1.,.0080)*1.3*d1;I+=L;hot*=L;}
 else{float sg=vL==1?-1.:1.,st=vL==1?2.6:4.4,hd=clamp((uP-(vL==1?0.:.22))/.72,0.,1.),sw=mod(sg*(a-st),P2)/P2,dr=smoothstep(0.,.03,hd-sw+(hd>=1.?1.:0.));hot=exp(-max(hd-sw,0.)*22.)*step(sw,hd)*(1.-smoothstep(.93,1.,hd));
 if(vL==1){vec2 q=rot(uT*.23)*vQ;float b=atan(q.y,q.x);if(r<.755)I+=ln(star(q,9.,2.,.75),.0042)*.9*smoothstep(.40,.46,r);I+=ln(r-.752,.003)*.7+ln(r-.47,.0055);
  // the moon from new to full and back
  float c=b/P2*8.+.5,id=mod(floor(c),8.);float an=(floor(c))/8.*P2;vec2 e=vec2(cos(an),sin(an)),m=vec2(dot(q,vec2(-e.y,e.x)),dot(q,e)-.612)/.058;float ml=length(m);if(ml<1.7){float k=cos(id/8.*P2),s=id<4.5?1.:-1.,x=m.x*s,ed=sqrt(max(1.-m.y*m.y,0.));float li=smoothstep(-.12,.12,x-k*ed)*smoothstep(1.+px*18.,1.-px*18.,ml);I+=li*.75+ln((ml-1.)*.058,.003)*.9;}
  float s2=b/P2*16.;vec2 g=vec2((fract(s2)-.5)*P2*.52/16.,r-.52);I+=ln(max(abs(g.x)+abs(g.y)-.010,0.),.003)*.8;}
 else{vec2 q=rot(-uT*.34)*vQ;if(r<.41)I+=ln(star(q,7.,2.,.40),.0045)*smoothstep(.13,.16,r);I+=ln(r-.405,.0045)+ln(r-.145,.005)+ln(r-.10,.003)*.6;float b=atan(q.y,q.x),k=b/P2*14.;float ray=abs(fract(k)-.5)*P2/14.*r;I+=ln(ray,.0028)*step(.17,r)*step(r,.23+.04*step(.5,fract(k*.5)))*.8;}
 I*=dr;hot*=I;}
 vec3 c=mix(vec3(1.,.40,.06),vec3(1.,.66,.28),clamp(I*.55,0.,1.))*I+vec3(1.,.70,.38)*hot*2.6;c=mix(c,c*vec3(.92,.86,1.35),vL==1?.5:0.);
 // a breath of light in the disc
 float f=vL==0?exp(-pow((r-.88)/.16,2.))*.050+.018*smoothstep(1.05,.2,r):0.;c+=vec3(1.,.52,.18)*f*uLk;o=vec4(c*uI,0.);}`;
 // ---- sparks: each knows where and when it came into being, with what speed; air holds it, its weight draws it down. Seen as a small streak along its way during half a picture
 const VS_SPK=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;uniform mat4 uVP,uPVP,uM,uPM;uniform float uF,uK,uG,uPx,uAsp,uSwirl,uTw,uYg;uniform vec3 uW;out vec2 vQ;out vec3 vC;out float vZ;
vec3 at(float t){float q=(1.-exp(-uK*t))/uK;vec3 p=iA.xyz+iB.xyz*q+uW*(t-q)+vec3(0.,-uG*(t-q),0.);float s=iC.w*40.;return p+uSwirl*(1.-exp(-t*1.5))*vec3(sin(t*(1.1+iC.w)+s),.35*sin(t*1.7+s*2.),cos(t*(1.3+.5*iC.w)+s*1.7));}
void main(){float t=(uF-iA.w)/30.,L=iB.w;if(t<0.||t>=L){gl_Position=vec4(2.,2.,2.,1.);return;}vec4 A=uVP*uM*vec4(at(t),1.),B=uPVP*uPM*vec4(at(max(t-.0167,0.)),1.);float w0=A.w;if(A.w<.06||B.w<.06){gl_Position=vec4(2.,2.,2.,1.);return;}
 float q=t/L,sz=.0042+.0075*fract(iC.w*17.3),I=smoothstep(0.,.05,q)*(1.-uYg*(1.-smoothstep(.02,.20,t)))*pow(1.-q,1.3)*(.82+.18*sin(t*(9.+7.*iC.w)+iC.w*50.)*uTw);vec2 a=A.xy/A.w*vec2(uAsp,1.),b=B.xy/B.w*vec2(uAsp,1.),d=a-b;float l=length(d);l=.045*(1.-exp(-l/.045));/* half a picture of her fast hand drew every spark out so far that all of them lay on one another as a thick gold smear beside her head (film 4870-4890) */d=l>1e-6?normalize(d):vec2(0.,1.);b=a-d*l;float r=sz/w0*1.6,m=max(r,uPx*1.1);float k=min(1.,r/m);k*=k;k*=m*2.4/(m*2.4+l)*1.0+.06*l/(m*2.4+l);
 vec2 n=vec2(-d.y,d.x),e=mix(b,a,aQ.y*.5+.5)+n*aQ.x*m*2.2+d*aQ.y*m*2.2;vQ=vec2(aQ.x,aQ.y);vC=iC.rgb*I*k;vZ=w0;gl_Position=vec4(e/vec2(uAsp,1.)*w0,A.z,w0);}`;
 const FS_SPK=`in vec2 vQ;in vec3 vC;in float vZ;uniform sampler2D uDep;uniform float uOcc;uniform vec2 uRes;layout(location=0)out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;if(uOcc>0.){float z=texture(uDep,gl_FragCoord.xy/uRes).z;if(z>0.&&z<vZ-.05)discard;}float e=1.-r;o=vec4(vC*(e*e*.60+pow(e,8.)*1.3)*mix(vec3(1.,.82,.62),vec3(1.),pow(e,6.)),0.);}`;
 let P=null,trB=null;const quad=[-1,-1,1,-1,1,1,-1,1];
 const col=(R,w)=>w<.72?[1.0,.52+.16*R(),.12+.14*R()]:w<.90?[1.0,.80,.52]:w<.96?[1.0,.30,.38]:[.40,.62,1.0];
 const mk=I=>new Mesh(new Float32Array(quad),[2],[0,1,2,0,2,3],I,[4,4,4]);
 const init=()=>{if(P)return P;const R=rng(9021),I=[],N=()=>{let s=0;for(let i=0;i<4;i++)s+=R()-.5;return s*.9;};
  // from her finger tips, all the way they go
  const n=3600,a=T.b-14,b=T.held-6;for(let i=0;i<n;i++){const f=a+(i+R())/n*(b-a),p=tip(f),v=V.mul(V.sub(tip(f+1),tip(f-1)),15),fast=i%9===0?2.2:1,L=(.50+1.1*R()*R())*(i%9===0?1.4:1);I.push(p[0]+.008*N(),p[1]+.008*N(),p[2]+.008*N(),f,v[0]*.35+N()*.26*fast,v[1]*.35+.10+N()*.26*fast,v[2]*.3+N()*.26*fast,L,...V.mul(col(R,R()),(1.2+1.4*R())*.36*mix(1+.8*early(f),.14,G(T.c-4,T.back+4,f))),R());}
  P={sig:new Prog('sigil',FS_SIG,VS_SIG),spk:new Prog('spark',FS_SPK,VS_SPK),hand:mk(I),tr:new Prog('sptrail',`in float vV,vA;layout(location=0)out vec4 o;void main(){float e=1.-vV*vV;o=vec4((vec3(1.,.40,.07)*e*e*1.25+vec3(1.,.72,.36)*pow(e,9.)*1.9)*vA,0.);}`,`#version 300 es
layout(location=0)in vec4 aP;layout(location=1)in float aA;uniform mat4 uVP;out float vV,vA;void main(){vV=aP.w;vA=aA;gl_Position=uVP*vec4(aP.xyz,1.);}`)};
  trB={b:gl.createBuffer(),v:gl.createVertexArray()};gl.bindVertexArray(trB.v);gl.bindBuffer(gl.ARRAY_BUFFER,trB.b);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,20,16);gl.bindVertexArray(null);return P;};
 // where she begins, her hand is before the white path of the moon: there it all shines more
 const early=f=>1-sstep(T.b+14,T.b+46,f);
 // a band of light along points; q: [place, half width, light] of each
 const band=(q,cam)=>{if(q.length<3)return;const o=[];q.forEach(([p,w,A],i)=>{const d=V.norm(V.sub(q[min(q.length-1,i+1)][0],q[max(0,i-1)][0])),s=V.norm(V.cross(d,V.norm(V.sub(p,cam.pos))));for(const g of[-1,1])o.push(...V.mad(p,s,g*w),g,A);});
  gl.bindBuffer(gl.ARRAY_BUFFER,trB.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);P.tr.use({uVP:cam.vp});gl.bindVertexArray(trB.v);gl.drawArrays(gl.TRIANGLE_STRIP,0,q.length*2);gl.bindVertexArray(null);};
 // the fresh light right behind her finger tips. It and the sparks gather their light only as they leave the hand (uYg): so one sees her spread fingers
 const trail=(f,it,cam)=>{if(f<T.b-12||f>T.held)return;const n=100,life=SIGNS?26:36,q=[],on_=(1+1.2*early(f))*G(T.b-12,T.b-2,f)*(1-.72*G(T.back,T.out,f))*(1-G(T.grip-4,T.held-6,f));for(let i=0;i<=n;i++){const g=f-i/n*life;if(g<T.b-14)break;const k=i/n;q.push([M.pt(it.m,V.add(tip(g),[0,0,.02*k])),.017*(1-k)**.7+.003,/* where the hand rests the pieces lie on one another: their light goes by the way they cover */min(1,V.len(V.sub(tip(g+.13),tip(g-.13)))/.0036)*on_*(1-k)**1.5*.8*(.40+.60*sstep(0,.16,k))]);}q.forEach((e,i)=>e[2]*=min(1,(q.length-1-i)/6));band(q,cam);};
 // from her finger tips a spark flies out to the place of every sign and becomes it
 const flights=(f,it,cam,S)=>{if(!S)return;lit().forEach((t1,i)=>{const t=(f-t1+11)/11;if(t<=0||t>=1.5)return;const g=t1-9,th=A0+(i+.5)/NR*TAU,p0=M.pt(it.m,tip(g)),p1=V.add(S.pos,V.add(V.mul(S.x,cos(th)*.872*S.r),V.mul(S.y,sin(th)*.872*S.r))),v=M.dir(it.m,V.sub(tip(g+2),tip(g-2))),d=V.len(V.sub(p1,p0)),pc=V.add(V.mix(p0,p1,.35),V.mul(V.norm(v),.16*d)),at=u=>V.add(V.add(V.mul(p0,(1-u)*(1-u)),V.mul(pc,2*u*(1-u))),V.mul(p1,u*u)),e=u=>{u=clamp(u);return u*u*(3-2*u);},q=[];
  for(let k=0;k<=30;k++){const u=e(t-k/30*.45),p=at(u),w=V.len(V.sub(p,cam.pos));q.push([p,.0046*w*(1-k/30)**.8+.0006*w,1.5*(1-k/30)**1.6*sstep(0,.2,t)*(1-sstep(1.05,1.5,t))]);}band(q,cam);});};
 const spin=f=>{const a=T.c,x=f<a?0:f<a+40?(f-a)**2/80:f-a-20;return x/FPS+3*G(T.out,T.grip+8,f);};
 const show=(u,vp,n)=>{P.sig.use({uVP:vp,...u});gl.bindVertexArray(FSQ);gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);gl.bindVertexArray(null);};
 // the line at her hand; when she thrusts the hand out it flies ahead and melts into the rim of the great circle
 const line=(f,it,cam,S)=>{if(f<T.b-12||f>T.out+14)return;const C=ring(),u=G(T.back+3,T.out+12,f),c0=M.pt(it.m,C.c),d0=V.sub(c0,cam.pos),l0=V.len(d0),dS=S?V.sub(S.pos,cam.pos):d0,lS=V.len(dS),l=Math.exp(mix(Math.log(l0),Math.log(lS),u)),am=mix(C.r/l0,S?S.r/lS:C.r/l0,u),dir=V.norm(V.mix(V.norm(d0),V.norm(dS),u)),pos=V.mad(cam.pos,dir,l),x=V.norm(V.mix(M.dir(it.m,C.x),S?S.x:[1,0,0],u)),y=V.norm(V.mix(M.dir(it.m,C.y),S?S.y:[0,1,0],u));
  show({uMode:0,uC:pos,uX:x,uY:y,uN:V.cross(y,x),uR:am*l,uH:(ang(f)-A0)/TAU,uP:0,uLk:0,uI:.95*(1+1.3*early(f))*sstep(T.b-12,T.b,f)*(1-sstep(T.out,T.out+14,f)),uT:0,uTt:f/FPS,uPl:sstep(T.c-1,T.c+17,f)},cam.vp,1);};
 const great=(f,cam,S)=>{if(!S||S.I<=.002)return;show({uMode:1,uC:S.pos,uX:S.x,uY:S.y,uN:S.n,uR:S.r,uH:1,uP:sstep(T.c+4,T.out+16,f),uLk:clamp((f-T.c)/20),uRn:lit().map(t=>(f-t)/FPS),uI:.85*S.I,uT:spin(f),uTt:f/FPS,uPl:0},cam.vp,3);};
 // what is drawn in the layer in which she is, after her: her body hides what lies behind it
 const extra=[];   // (f, it, cam, pcam) => {}: for what flies past her
 const dr=drawRider;drawRider=function(it,cam,pcam,L,t,velK){dr(it,cam,pcam,L,t,velK);if(!on()||!JOURNEY||JX&&JX.peek||NORIDER||it.kind!=='rider2')return;init();const f=now();
  gl.enable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);
  if(JLIGHT.k==='E'&&f<T.held+50){const S=sigM(f,it,cam);if(SIGNS){great(f,cam,S);flights(f,it,cam,S);line(f,it,cam,S);}trail(f,it,cam);
   P.spk.use({uVP:cam.vp,uPVP:pcam.vp,uM:it.m,uPM:it.pm||it.m,uF:f,uK:2.2,uG:.55,uW:[.10,.05,.30],uPx:2/(H*FGK),uAsp:ASP,uSwirl:.035,uTw:1,uYg:.72,uOcc:0,uDep:POST.black,uRes:[W,H]});P.hand.draw();}
  for(const e of extra)e(f,it,cam,pcam);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.disable(gl.BLEND);gl.depthMask(true);};
 return{T,now,cut,on,her,pose,tip,sig,sigM,ang,lit,ring,init,extra,mk2:mk,col,GOLD,get P(){return init();}};})();
