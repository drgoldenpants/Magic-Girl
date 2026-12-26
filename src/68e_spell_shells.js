// ---------- the fireworks over the bay (journey, leg E2; city pictures from 4812 on), built like real shells: a comet climbs from a barge and sheds gold, the burst throws its stars out into the air that holds them; each star flies its own way, burns its own time, changes
// colour, leaves glowing grains behind that sink and go out one by one; smoke stays where the burst was, drifts off and is lit by it and by all that burst after it. Their light: SHELLS.lamps (her: 39g_city_up.js; sea and houses: here). ----------
// The stars of the last seven are those the spell takes hold of: from SPELLT.hold on 68e_spell_dust.js goes on with them, on the very same ways (SHELLWAY).
const SHELLS={
 // n: stars | inner: from which star on they belong to the heart | jit: how uneven the directions are | ir: size of the heart | k: hold of the air (1/s) | sink (m/s) | tail (s) | life (s) | head: size of a star (m) | w: half width of its tail (m) | gr: grains a second | hi, ti: light of star and tail | two: when the colour turns (share of its life)
 kind:{peony:{n:300,inner:226,jit:.17,ir:.46,k:2.5,sink:6,tail:.26,life:2.5,head:1.25,w:1.0,gr:46,hi:1.35,ti:.55,two:.46},
  chrys:{n:210,inner:190,jit:.15,ir:.35,k:2.1,sink:8,tail:.95,life:2.8,head:1.05,w:1.35,gr:30,hi:.95,ti:.95,two:.62},
  willow:{n:230,inner:230,jit:.20,ir:1,k:1.5,sink:14.5,tail:2.5,life:4.8,head:.85,w:1.6,gr:22,hi:.55,ti:1.0,two:2},
  palm:{n:26,inner:20,jit:.42,ir:.45,k:1.55,sink:11,tail:1.25,life:3.3,head:1.9,w:3.4,gr:34,hi:1.5,ti:1.7,two:2},
  dahlia:{n:96,inner:74,jit:.24,ir:.42,k:2.3,sink:9,tail:.42,life:2.9,head:2.2,w:1.5,gr:36,hi:1.7,ti:.6,two:.5}},
 col:{red:[1.0,.085,.055],rose:[1.0,.13,.30],gold:[1.0,.52,.14],amber:[1.0,.38,.07],silver:[1.0,.90,.74],green:[.20,1.0,.26],teal:[.06,.86,.78],blue:[.13,.27,1.0],violet:[.52,.17,1.0],lemon:[1.0,.80,.22]},
 RISE:2.5,WIND:[2.3,.25,.9],
 // their times are uneven on purpose, twice two come almost together: an even beat looks like a blinking light
 // free ones: [burst, place in the picture (-1..1 across, up in half heights) 20 pictures later, distance, radius, kind, colour, colour it turns to, tint of the tail]
 free:[[4824,.52,.02,1750,190,'willow','gold','gold','gold'],[4843,-.30,.74,1050,150,'peony','rose','silver','gold'],[4848,.70,.30,1250,135,'chrys','gold','green','gold'],[4871,-.05,.52,1500,150,'dahlia','teal','lemon','silver'],[4893,.60,.60,900,170,'willow','gold','gold','gold'],[4898,-.36,.60,820,105,'peony','blue','silver','gold'],[4915,.40,.12,1150,95,'palm','amber','amber','gold']],
 // those of the spell: [burst, aside, above, beyond the middle of the ring, radius, kind, colours, light, 1: climbs without a comet (it would stand behind her head like an aerial)]
 own:[[4924,-120,150,70,118,'chrys','red','gold','gold',1,1],[4940,125,172,10,140,'peony','violet','teal','gold'],[4945,96,6,40,84,'dahlia','lemon','red','silver'],[4962,196,66,80,105,'chrys','rose','silver','gold',.72],[4980,-6,196,40,158,'willow','gold','gold','gold',1,1],[4984,-172,62,10,92,'peony','green','lemon','gold'],[4993,84,92,60,112,'peony','red','silver','gold',.55]],
 // seconds since the burst; for those of the spell time stands still when it takes hold
 age(q,f){const t=(f-q.f)/FPS,h=(SPELLT.hold-q.f)/FPS;return !q.own||t<h?t:h+(1-exp(-3.6*(t-h)))/3.6;},
 list(){return this.L||=(()=>{const L=[],B=this.barges(),mk=(f,c,R,kind,a,b,t,own,lt=1,mute=0)=>{const r=rng(f*7+3),u=()=>{const y=2*r()-1,g=r()*TAU,s=Math.sqrt(1-y*y);return[s*cos(g),y,s*sin(g)];},z=u(),x=V.norm(V.cross(z,u())),K={...this.kind[kind]};K.hi*=lt;K.ti*=lt;let ft=B[0];for(const q of B)if(Math.hypot(q[0]-c[0],q[1]-c[2])<Math.hypot(ft[0]-c[0],ft[1]-c[2]))ft=q;const o=V.sub(c,[ft[0],0,ft[1]]);
   L.push({mute,f,c,R,kind,K,own,seed:r(),Q:[x,V.cross(z,x),z],ax:V.mul(u(),1),bx:u(),v0:V.mul(o,.055),foot:[ft[0]+(r()-.5)*22,3.4,ft[1]+(r()-.5)*4],A:this.col[a],B:this.col[b],tail:V.mix(this.col[t],[1,.62,.26],.35)});};
  for(const q of this.free){const c=this.spot(q);mk(q[0],c,q[4],q[5],q[6],q[7],q[8],0);}for(const q of this.own)mk(q[0],SPELLP.at(q[1],q[2],q[3]),q[4],q[5],q[6],q[7],q[8],1,q[9],q[10]);return L;})();},
 spot(q){return this.sp?.[q[0]]||((this.sp||={})[q[0]]=(()=>{const c=CITY.view(q[0]+20);return M.pt(c.w,[q[1]*ASP/c.F*q[3],q[2]/c.F*q[3],-q[3]]);})());},
 // the barges they are shot from: two that are there all evening, two under the place of the spell, more far out
 barges(){return this.B||=(()=>{const o=[...FIREW.barge.slice(0,2)],p=(u,w)=>{const q=SPELLP.at(u,0,w);o.push([Math.round(q[0]),Math.round(q[2])]);};p(-55,60);p(150,70);o.push([880,-1580],[430,-1870],[1120,-1010]);return o;})();},
 // it comes up over about seven pictures, not at once: many bursts follow one another, and water and town must not pulse with them
 // the stars, tails and rays themselves swell over the same seven pictures (.25 s in the shaders below), so no burst stands there at once
 // how much light a shell gives (1: a middle one at its brightest) and its colour
 power(q,f){const t=this.age(q,f);if(t<=0)return null;const K=q.K,L=K.life,s=(q.R/120)**1.3*(K.hi*.55+K.ti*.45),two=K.two<1?sstep(K.two-.12,K.two+.12,t/L):0,fl=exp(-t*9),I=.88*s*sstep(0,.27,t)**1.4*(.95*fl+(q.kind==='willow'?exp(-t*.62):1-sstep(.50*L,.98*L,t))*(.62+.38*exp(-t*1.2)));
  let c=V.mix(V.mix(q.A,q.B,two),q.tail,q.kind==='willow'?.8:.28);c=V.mix(c,[1,.80,.55],clamp(1.2*fl));let k=I;if(q.own){const h=sstep(SPELLT.hold-4,SPELLT.hold+14,f);k=mix(I,.34*s,h)*(1-sstep(SPELLT.go+8,SPELLT.go+46,f));c=V.mix(c,[1,.50,.15],sstep(SPELLT.go,SPELLT.go+24,f));}return k<=.0015?null:{p:q.c,R:q.R,c,I:k};},
 // all lights of picture f: the shells and the bright disc their dust becomes
 lamps(f){if(this.lf===f)return this.lc;const o=[];for(const q of this.list()){const p=this.power(q,f);if(p)o.push(p);}const r=HOLE.glow(f)*(1-sstep(HOLE.GULP-8,HOLE.GULP+2,f));if(r>.002)o.push({disc:1,p:HOLE.C,R:60,c:[1,.52,.17],I:1.1*r});o.sort((a,b)=>b.I-a.I);const z=o[10]?o[10].I:0;for(const q of o)q.I=max(0,q.I-z);this.lf=f;return this.lc=o.slice(0,10);},
 uni(f,k=1){const P=new Float32Array(40),C=new Float32Array(30);this.lamps(f).forEach((q,i)=>{P.set([...q.p,q.R],i*4);C.set(V.mul(q.c,q.I*k),i*3);});return{uBP:P,uBC:C};},
 on:X=>(X.f>4811.5||CUP.on)&&X.pass!=='pano'};
// ---- where star i is, t seconds after the burst (uS: 0 burst, 1 climbing | t | radius | seed; uSh: stars, first of the heart, unevenness, size of the heart; uMo: air, sink, tail, life)
const SHELLWAY=`uniform vec4 uS,uSh,uMo;uniform vec3 uC,uFoot,uV0,uQa,uQb,uQc,uAx,uBx,uW;
float hh(float a){return fract(sin(a*12.9898+uS.w*78.233)*43758.5453);}
vec3 sd;float sk,sR,sL,sI;bool sIn;
void star(float i){float n=uSh.x,h=hh(i+.5);sIn=i>=uSh.y;float m=sIn?n-uSh.y:uSh.y,j=sIn?i-uSh.y:i,y=1.-2.*(j+.5)/m,g=j*2.39996+h*.8,r=sqrt(max(1.-y*y,0.));vec3 d=vec3(r*cos(g),y,r*sin(g));
 d=normalize(d+(vec3(hh(i+11.3),hh(i+23.7),hh(i+31.9))-.5)*uSh.z*2.);d=uQa*d.x+uQb*d.y+uQc*d.z;float a=dot(d,uAx),b=dot(d,uBx);
 sd=d;sR=uS.z*(1.+.12*a+.13*(b*b-.33))*(.86+.26*hh(i+3.1))*(sIn?uSh.w:1.);sk=uMo.x*(.90+.20*hh(i+5.7));sL=uMo.w*(.60+.40*hh(i+7.7))*(1.+.08*b);sI=(.42+1.05*hh(i+9.9)*hh(i+9.9)+.1)*step(.05,hh(i+41.));}
vec3 way(float t){if(uS.x>.5){float x=clamp(t/uMo.w,0.,1.1),e=1.-pow(max(1.-x/1.1,0.),1.9);e/=.9895;vec3 p=mix(uFoot,uC,e);p.y+=length(uC.xz-uFoot.xz)*.22*e*(1.-e);p+=vec3(cos(t*9.+uS.w*30.),0.,sin(t*9.+uS.w*30.))*1.1*x*(1.-x*.5);return p;}
 float q=(1.-exp(-sk*t))/sk,w=t*t/(1.6+t)*uS.z*.013;vec3 p=uC+sd*sR*sk*q+uV0*q+uW*(t-q);p.y-=uMo.y*(t-q)*min(1.,.35+.3*t);return p+vec3(sin(t*1.9+sd.y*9.+uS.w*40.),.5*sin(t*2.3+sd.x*8.),sin(t*1.7+sd.z*9.+2.))*w;}
// a grain the star left behind at te, a seconds ago
vec3 grainAt(float te,float a){vec3 p=way(te);float q=(1.-exp(-1.7*a))/1.7;p+=uW*(a-q);p.y-=4.2*(a-q);return p;}
`;
{const S=SHELLS;
 const HZ=`float hz=exp(-l*.00030*exp(-max(uC.y,0.)*.0016));`;
 // the tail: a band along the way of the star, made of single grains, each with its own hours
 const VS_T=CITYVS+SHELLWAY+`uniform vec4 uTq;/* half width, light, share still there, smoke before the far side */uniform vec3 uA;uniform float uAsp,uFk,uClip;layout(location=0)in vec2 aP;out vec4 vG;out float vE,vI;flat out float vH;
void main(){float i=float(gl_InstanceID),T=uS.y,s=aP.x;star(i);float rise=step(.5,uS.x);if(rise>.5){sL=uMo.w;sI=1.;}
 float full=uMo.z*(rise>.5?1.:.72+.56*hh(i+13.)),tl=min(full,T*.9),a0=max(T-sL,0.),a=mix(a0,tl,s),te=T-a;vH=hh(i+77.)*61.;vE=aP.y;
 if(a0>=tl||sI<=0.){gl_Position=vec4(2.,2.,2.,1.);vG=vec4(0.);vI=0.;return;}
 vec3 p=grainAt(te,a),p2=grainAt(te+.012,max(a-.012,0.));vec4 A=uVP*vec4(p,1.),B=uVP*vec4(p2,1.);float l=length(p-uEye),u=a/full,w=uTq.x*(.50+1.15*u)*(sIn?.7:1.),m=max(w,uPx*l*1.5);
 // one that comes straight at the eye shows hardly any length: then it is narrow too
 {vec3 q0=grainAt(T-a0,a0),q1=grainAt(T-tl,tl),v=normalize(q0-uEye);m=min(m,uPx*l*1.0+.45*length(cross(v,q1-q0)));}
 vec2 e=(B.xy/B.w-A.xy/A.w)*vec2(uAsp,1.);e=length(e)>1e-7?normalize(e):vec2(0.,1.);${HZ}
 float z=dot(p-uC,normalize(uC-uEye))/uS.z,sm=rise>.5?1.:exp(-uTq.w*smoothstep(-.2,.9,z));
 vG=vec4(te,u,m/max(uPx*l,1e-4),a);vI=uTq.y*sI*hz*sm*min(1.,w/m)*smoothstep(30.,130.,l)*(p.y<uClip?0.:1.)*(rise>.5?smoothstep(0.,.10,T):pow(smoothstep(0.,.25,T),1.3));
 A.xy+=vec2(-e.y/uAsp,e.x)*aP.y*m*uFk/l*A.w;gl_Position=A.w<1.?vec4(2.,2.,2.,1.):A;}`;
 const FS_T=`in vec4 vG;in float vE,vI;flat in float vH;uniform vec3 uTc;uniform vec2 uGr;layout(location=0)out vec4 o;
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
void main(){float u=clamp(vG.y,0.,1.),c0=vG.x*uGr.x,fw=fwidth(c0),e=1.-vE*vE,g=0.,av=pow(1.-u,1.35);
 float lanes=clamp(vG.z*.5,1.,3.);for(int k=0;k<2;k++){float fk=float(k);vec2 c=vec2(c0*(1.+.63*fk)+vH*(1.+fk),vE*lanes*.75+vH*.37+fk*.5),i=floor(c),f=c-i-.5;vec3 r=h3(i+vec2(floor(vH*17.)*3.,fk*91.));f-=(r.xy-.5)*.44;float lf=.18+.95*r.z*r.z;g+=exp(-f.x*f.x*13.-f.y*f.y*9.)*(1.-smoothstep(lf*.45,lf,u))*(.55+1.1*r.x);}
 g=mix(g*1.75,av,smoothstep(.30,.85,fw));g=mix(av*1.15,g,smoothstep(.02,.16,u));
 // they cool: pale gold, orange, deep red
 vec3 h=mix(vec3(1.,.86,.62),uTc,smoothstep(0.,.22,u));h=mix(h,uTc*vec3(1.,.60,.34),smoothstep(.18,.62,u));h=mix(h,vec3(.80,.13,.025),smoothstep(.55,1.,u)*.8);
 o=vec4(h*g*e*vI*(1.-.55*u),0.);}`;
 // the star itself: a burning point, drawn as long as it moves during half a picture
 const VS_H=CITYVS+SHELLWAY+`uniform vec4 uHq;/* size, light, share still there, when the colour turns */uniform vec3 uA,uB;uniform float uAsp,uFk,uClip,uTau;layout(location=0)in vec2 aP;out vec2 vQ;out vec3 vC;out float vK;
void main(){float i=float(gl_InstanceID),T=uS.y;star(i);float rise=step(.5,uS.x);if(rise>.5){sL=uMo.w;sI=1.;}float q=T/sL;if(q>=1.||sI<=0.||T<=0.){gl_Position=vec4(2.,2.,2.,1.);vQ=vec2(0.);vC=vec3(0.);vK=1.;return;}
 vec3 p=way(T),b=way(max(T-.0167,0.));vec4 A=uVP*vec4(p,1.),B=uVP*vec4(b,1.);if(A.w<1.||B.w<1.){gl_Position=vec4(2.,2.,2.,1.);vQ=vec2(0.);vC=vec3(0.);vK=1.;return;}
 float l=length(p-uEye),w=uHq.x*(sIn?.8:1.)*(.8+.4*hh(i+17.)),m=max(w,uPx*l*1.05);${HZ}
 float t2=uHq.w*(.88+.24*hh(i+19.)),tw=smoothstep(t2-.05,t2+.05,q);vec3 c=mix(sIn?uB:uA,sIn?mix(uB,uA,.15):uB,tw);c=mix(vec3(1.,.84,.62),c,smoothstep(.03,.24,T));
 float I=pow(smoothstep(0.,.25,T),1.3)*(1.-smoothstep(.80,1.,q))*(1.-.35*q)*(1.+.5*tw*(1.-smoothstep(t2+.05,t2+.3,q)));if(rise>.5)I=smoothstep(0.,.2,T)*(.75+.25*sin(T*31.+uS.w*9.))*(1.-smoothstep(.93,1.,q));
 float z=dot(p-uC,normalize(uC-uEye))/uS.z,sm=rise>.5?1.:exp(-uTau*smoothstep(-.2,.9,z))*(1.-.12*z);
 vC=c*I*sI*uHq.y*hz*sm*pow(w/m,1.6)*smoothstep(30.,130.,l)*(p.y<uClip?0.:1.);
 vec2 a2=A.xy/A.w*vec2(uAsp,1.),b2=B.xy/B.w*vec2(uAsp,1.),d=a2-b2;float n=length(d);d=n>1e-6?d/n:vec2(0.,1.);n=min(n,.2);float r=m*uFk/l*2.9;vK=1.+n*.5/r;vC*=1./(1.+n/r*.55);
 vec2 e=(a2+b2)*.5+vec2(-d.y,d.x)*aP.x*r+d*aP.y*(r+n*.5);vQ=vec2(aP.x,aP.y*vK);gl_Position=vec4(e/vec2(uAsp,1.)*A.w,A.z,A.w);}`;
 const FS_H=`in vec2 vQ;in vec3 vC;in float vK;layout(location=0)out vec4 o;void main(){float y=max(abs(vQ.y)-(vK-1.),0.),r=vQ.x*vQ.x+y*y;if(r>1.)discard;float e=1.-r,c=exp(-r*22.);float mx=max(vC.r,max(vC.g,vC.b));o=vec4(vC*(e*e*.16+exp(-r*8.)*1.15)+mix(vC,vec3(mx),.55)*c*1.5,0.);}`;
 // sparks, uKq: what they are | size | light | how many a star has. 0: stars that end in a crackle, each falls apart into a few fine ones; 1: embers that drop out of the tails of a willow; 2: the break itself, a flower of short hot rays.
 // every one of them swells and dies over many pictures: none may blink
 const VS_K=CITYVS+SHELLWAY+`uniform vec4 uKq;uniform vec3 uA;uniform float uAsp,uFk,uClip,uTau;layout(location=0)in vec2 aP;out vec2 vQ;out vec3 vC;out float vK;
void main(){int M=int(uKq.w),id=gl_InstanceID;float i=float(id/M),k=float(id%M),T=uS.y,h1=hh(i*3.7+k*17.3+101.),h2=hh(i*5.1+k*9.7+203.),h3_=hh(i*2.3+k*29.1+307.);star(i);
 float y=2.*h1-1.,g=h2*6.2832,rr=sqrt(max(1.-y*y,0.));vec3 d=vec3(rr*cos(g),y,rr*sin(g)),b;float tc,lf,v,kk,sk_;
 if(uKq.x<.5){tc=sL*(.80+.15*hh(i+51.))+.10*k*h3_;lf=.50+.45*h3_;v=(16.+20.*h2)*uS.z/120.;kk=3.6;sk_=5.;b=way(tc);}
 else if(uKq.x<1.5){tc=mix(.55,sL*.96,h3_);lf=1.0+.9*h2;v=2.6;kk=2.;sk_=12.;b=way(tc);}
 else{tc=0.;lf=.34+.40*h3_*h3_;v=uS.z*(1.5+2.6*h2*h2);kk=6.5;sk_=2.;b=uC;}
 float a=T-tc;vQ=vec2(0.);vC=vec3(0.);vK=1.;gl_Position=vec4(2.,2.,2.,1.);if(a<=0.||a>=lf||sI<=0.)return;
 float a1=max(a-.0167,0.),e0=(1.-exp(-kk*a))/kk,e1=(1.-exp(-kk*a1))/kk;vec3 p=b+d*v*e0+uW*(a-e0),q=b+d*v*e1+uW*(a1-e1);p.y-=sk_*a*a/(1.+a);q.y-=sk_*a1*a1/(1.+a1);
 vec4 A=uVP*vec4(p,1.),B=uVP*vec4(q,1.);if(A.w<1.||B.w<1.)return;float l=length(p-uEye),m=max(uKq.y*(.7+.6*h1),uPx*l*1.0),w=uKq.y*(.7+.6*h1),u=a/lf;${HZ}
 float I=smoothstep(0.,.10,a)*(1.-u)*(1.-u);if(uKq.x>1.5)I=pow(smoothstep(0.,.23,a),1.3)*(1.-u)*(1.-u);vec3 c=mix(vec3(1.,.88,.68),uKq.x>1.5?mix(uA,vec3(1.,.62,.28),.5):vec3(1.,.50,.16),smoothstep(0.,.75,u));
 float z=dot(p-uC,normalize(uC-uEye))/uS.z;vC=c*I*uKq.z*(.45+1.1*h2)*hz*exp(-uTau*smoothstep(-.2,.9,z))*pow(w/m,1.5)*smoothstep(30.,130.,l)*(p.y<uClip?0.:1.);
 vec2 a2=A.xy/A.w*vec2(uAsp,1.),b2=B.xy/B.w*vec2(uAsp,1.),dd=a2-b2;float n=length(dd);dd=n>1e-6?dd/n:vec2(0.,1.);n=min(n,.2);float r=m*uFk/l*2.9;vK=1.+n*.5/r;vC*=1./(1.+n/r*.40);
 vec2 e=(a2+b2)*.5+vec2(-dd.y,dd.x)*aP.x*r+dd*aP.y*(r+n*.5);vQ=vec2(aP.x,aP.y*vK);gl_Position=vec4(e/vec2(uAsp,1.)*A.w,A.z,A.w);}`;
 // the smoke: a ball of it, thick in the middle, drawn out along the ways of the stars; it swells, drifts and thins. Looked through in steps; lit by the burst from within, by the others from their side, faintly by the moon and the city
 const VS_S=CITYVS+`uniform vec4 uG;layout(location=0)in vec2 aP;uniform vec3 uX,uY;out vec3 vP;void main(){vP=uG.xyz+(uX*aP.x+uY*aP.y)*uG.w;gl_Position=uVP*vec4(vP,1.);}`;
 const FS_S=CITYFS.replace('layout(location=1)out vec4 vel;','')+`in vec3 vP;uniform sampler3D uNoi;uniform vec4 uG,uK;/* thickness, light of the stars, of the flash, size of the ball of stars */uniform vec3 uL,uFl,uAm,uDi,uDc,uOf;uniform float uN;
void main(){vec3 rd=normalize(vP-uEye),q=(uEye-uG.xyz)/uG.w;float b=dot(q,rd),c=dot(q,q)-1.,h=b*b-c;if(h<=0.)discard;h=sqrt(h);float t0=max(-b-h,0.),t1=-b+h;if(t1<=0.)discard;float ds=(t1-t0)/uN,T=1.;vec3 L=vec3(0.);
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(float i=0.;i<uN;i++){vec3 p=q+rd*(t0+(i+.4+.2*j)*ds);float r=length(p);vec3 d=p/max(r,1e-3);float n=texture(uNoi,p*.55+uOf).r,n2_=texture(uNoi,p*1.55-uOf*1.7).r;
  float w=n*.62+n2_*.38;if(w<=.36)continue;float core=smoothstep(.70,.05,r+1.1*(.5-n)),arm=smoothstep(.98,.30,r+.45*(.5-n2_));if(arm>0.)arm*=smoothstep(.48,.70,textureLod(uNoi,d*1.15+uOf*3.,0.).r);float de=core*smoothstep(.40,.66,w)*1.25+arm*smoothstep(.36,.70,w)*.6;if(de<=.003)continue;
  float a=1.-exp(-de*uK.x*ds),sh=(r-uK.w)*2.2;vec3 l=uL*uK.y*(.30+.95*exp(-sh*sh))+uFl*exp(-r*r*5.)+uAm+uDc*(.45+.55*clamp(dot(d,uDi)*r*1.6+.25,0.,1.))*(.6+.4*n);L+=T*a*l;T*=1.-a;if(T<.02)break;}
 float dist=length(uG.xyz-uEye),hz=exp(-dist*.00030*exp(-uG.y*.0016));float g=dot(vP-uG.xyz,vP-uG.xyz)/(uG.w*uG.w);
 o=vec4(L*hz+uFl*hz*(.24*exp(-g*60.)+.10*exp(-g*9.))*smoothstep(1.,.6,g)+uL*uK.y*hz*.05*smoothstep(1.,0.,g)*smoothstep(1.,0.,g),(1.-T)*.85);}`;
 // it is soft: worked out on a coarser raster and laid into the picture from there, at its own place in the depth
 const FS_L=CITYFS.replace('layout(location=1)out vec4 vel;','')+`in vec3 vP;uniform sampler2D uSm;uniform vec2 uVp;void main(){if(vP.y<uClip)discard;o=texture(uSm,gl_FragCoord.xy/uVp);if(o.r+o.g+o.b+o.a<.0004)discard;}`;
 // light of the bursts on the sea: on the slopes of the waves that send it to the eye; long broken lanes under every one of them
 const LMP=`uniform vec4 uBP[10];uniform vec3 uBC[10];`;
 const FS_W=CITYFS.replace('layout(location=1)out vec4 vel;','')+LMP+`in vec3 vP;
 // the same waves as in 39a_city_sea.js: they keep their size in the picture
 float farWave(vec2 p,vec2 d,float pa,float pc){vec3 L=vec3(atan(d.y,d.x)/.3927,log2(pa*1.45),log2(pc*3.6)),i0=floor(L),t=L-i0;t=t*t*(3.-2.*t);float s=0.,w2=0.;
     for(int k=0;k<8;k++){vec3 e=vec3(k&1,(k>>1)&1,k>>2),w=mix(1.-t,t,e),j=i0+e;float W=w.x*w.y*w.z;if(W<.015)continue;float A=j.x*.3927;vec2 u=vec2(cos(A),sin(A)),g=vec2(dot(p,u)/exp2(j.y)+uT*.30,dot(p,vec2(-u.y,u.x))/exp2(j.z)+uT*.07);s+=W*(n2(g+vec2(mod(j.x,16.)*37.+j.z*11.,j.y*23.))-.5);w2+=W*W;}
     return s/sqrt(max(w2,1e-4))*3.0;}
 void main(){vec3 v=uEye-vP;float l=length(v);v/=l;vec2 q=vP.xz;float fw=max(fwidth(q.x),fwidth(q.y));if(cmap(q).z>0.&&q.x<uBox.x+1./uBox.z)discard;vec3 s=vec3(0.);
 float s2=.013+.014*smoothstep(.35,.75,n2(q*.013+vec2(uT*.02,3.)));
 for(int i=0;i<10;i++){if(dot(uBC[i],vec3(1.))<=0.)continue;vec3 L=uBP[i].xyz-vP;float d=length(L);vec3 h=normalize(L/d+v);vec2 e=h.xz/h.y;float R=uBP[i].w/d,w=s2+R*R*.05;if(dot(e,e)>14.*w)continue;float F=.03+.97*pow(1.-max(dot(v,h),0.),5.);s+=uBC[i]*exp(-dot(e,e)/w)*F*(uBP[i].w*uBP[i].w)/(d*d*w);}
 if(dot(s,vec3(1.))<.002)discard;
 vec2 dh=normalize(v.xz);float pa=max(uPx*l/max(v.y,.002),.05),pc=max(uPx*l,.05),h=farWave(q,dh,pa*1.05,pc*1.35)*.62+farWave(q+311.,dh,pa*1.9,pc*2.7)*.42+farWave(q-173.,dh,pa*4.,pc*5.)*.14,g=1./(1.+exp(-(h-.42)*2.2));
 o=vec4(s*(.24+1.18*g)*uPass*exp(-l*.00030),0.);}`;
 // and on what stands on the shore: from the depth of the finished picture
 const FS_B=`in vec2 uv;uniform sampler2D uC0,uC1;uniform mat4 uCamM;uniform vec3 uEye;uniform float uF,uAsp;${LMP}layout(location=0)out vec4 o;vec3 at(vec2 p,float z){return uEye+mat3(uCamM)*(vec3((p*2.-1.)*vec2(uAsp,1.)/uF,-1.)*z);}
void main(){float z=texture(uC1,uv).z;if(z<=1.||z>5200.)discard;vec3 P=at(uv,z);if(P.y<.7)discard;vec2 px=1./vec2(textureSize(uC1,0));float zx=texture(uC1,uv+vec2(px.x,0.)).z,zX=texture(uC1,uv-vec2(px.x,0.)).z,zy=texture(uC1,uv+vec2(0.,px.y)).z,zY=texture(uC1,uv-vec2(0.,px.y)).z;
 vec3 a=abs(zx-z)<abs(zX-z)?at(uv+vec2(px.x,0.),zx)-P:P-at(uv-vec2(px.x,0.),zX),b=abs(zy-z)<abs(zY-z)?at(uv+vec2(0.,px.y),zy)-P:P-at(uv-vec2(0.,px.y),zY);vec3 n=cross(a,b);float nl=length(n);n=nl>0.?n/nl:vec3(0.,1.,0.);if(dot(n,uEye-P)<0.)n=-n;
 float edge=max(min(abs(zx-z),abs(zX-z)),min(abs(zy-z),abs(zY-z)))/z;vec3 E=vec3(0.);for(int i=0;i<10;i++){vec3 L=uBP[i].xyz-P;float d2=dot(L,L),d=sqrt(d2);E+=uBC[i]*(.30+.70*max(dot(n,L/d),0.)*(1.-smoothstep(.01,.05,edge)))*(uBP[i].w*uBP[i].w)/(d2+uBP[i].w*uBP[i].w);}
 vec3 c=texture(uC0,uv).rgb;float y=dot(c,vec3(.3,.5,.2));vec3 al=mix(vec3(y),c,.45);al=al/(1.+3.*y)*2.2+.018;o=vec4(E*al*exp(-z*.00034),0.);}`;
 const strip=N=>{const v=[],I=[];for(let i=0;i<=N;i++){const s=(i/N)**1.25;v.push(s,-1,s,1);if(i<N)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}return new Mesh(new Float32Array(v),[2],I);};
 const inst=(m,n)=>{gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.idx,gl.UNSIGNED_INT,0,n);gl.bindVertexArray(null);};
 // what the ways of a shell need (also for 68e_spell_dust.js)
 S.way=q=>({uC:q.c,uFoot:q.foot,uV0:q.v0,uQa:q.Q[0],uQb:q.Q[1],uQc:q.Q[2],uAx:q.ax,uBx:q.bx,uW:S.WIND,uSh:[q.K.n,q.K.inner,q.K.jit,q.K.ir],uMo:[q.K.k,q.K.sink,q.K.tail,q.K.life],uA:q.A,uB:q.B,uTc:q.tail});
 CITY.part.shells={init(){this.t=strip(12);this.q=new Mesh(new Float32Array([-1,-1,1,-1,-1,1,1,1]),[2],[0,1,2,1,3,2]);this.sea=new Mesh(new Float32Array([-1300,.05,-9000,9000,.05,-9000,9000,.05,3000,-1300,.05,3000]),[3],[0,1,2,0,2,3]);
   this.pt=new Prog('shell0',FS_T,VS_T);this.ph=new Prog('shell1',FS_H,VS_H);this.ps=new Prog('shell2',FS_S,VS_S);this.pl=new Prog('shell5',FS_L,VS_S);this.pk=new Prog('shell6',FS_H,VS_K);this.rt={};this.pw=new Prog('shell3',FS_W,CITYVS+`layout(location=0)in vec3 aP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(mix(uEye,vP,.9985),1.);}`);this.pb=new Prog('shell4',FS_B);},
  draw(){},
  // the smoke in front of one another, the farthest first, each with its own stars
  glow(X){if(!S.on(X))return;const f=X.f,cam=X.cam,far=q=>V.len(V.sub(q.c,cam.pos)),L=S.list().filter(q=>f>q.f-S.RISE*FPS&&f<q.f+330).map(q=>({q,t:(f-q.f)/FPS,l:far(q)})).sort((a,b)=>b.l-a.l),mi=X.pass==='mirror',lamps=S.lamps(f),base={...X.u,uAsp:ASP,uFk:cam.F};if(!L.length)return;
   const fb=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),kr=mi||vp[3]<=800?2:4,rw=Math.ceil(vp[2]/kr),rh=Math.ceil(vp[3]/kr),sm=this.rt[X.pass]||=new RT(rw,rh);if(sm.w!==rw||sm.h!==rh)sm.alloc(rw,rh);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
   gl.enable(gl.BLEND);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);
   if(!mi){gl.blendFunc(gl.ONE,gl.ONE);   /* on the very net of the sea: with a sheet of its own the light sank under the water for single pictures */this.pw.use({...X.u,...S.uni(f),uPass:2.6});(CITY.part.sea.m||this.sea).draw();}
   for(const{q,t,l}of L){const K=q.K,W_=S.way(q);
    if(t<S.RISE*0){if(q.mute||!X.vis(q.c,400))continue;gl.blendFunc(gl.ONE,gl.ONE);const u={...base,...W_,uS:[1,t+S.RISE,q.R,q.seed],uMo:[1,0,1.0,S.RISE],uTc:[1,.55,.20]};this.pt.use({...u,uTq:[1.5,1.25,1,0],uGr:[34,0]});inst(this.t,1);this.ph.use({...u,uA:[1,.66,.30],uB:[1,.66,.30],uHq:[1.3,1.5,1,2],uTau:0});inst(this.q,1);continue;}
    const T=S.age(q,f),rel=q.own?1-sstep(SPELLT.hold-2,SPELLT.hold+18,f):1,sr0=q.R*(1.02+.10*t+.55*sstep(0,.8,t)),dr=t-(1-exp(-1.2*t))/1.2,c0=V.add(V.add(q.c,V.mul(q.v0,.4*(1-exp(-2*t)))),[S.WIND[0]*dr,1.4*dr,S.WIND[2]*dr]),/* the hole draws the smoke along */[c,sr,gone]=HOLE.slide(c0,sr0,f,q.seed%1),near=sstep(sr*.55,sr*1.5,gone>0?V.len(V.sub(c,cam.pos)):l)*(1-sstep(.80,.97,gone)),th=2.6*sstep(0,.45,t)*exp(-t*.26)*sstep(11,6.5,t)*near*(1+.2*sstep(SPELLT.go+4,SPELLT.go+40,f)-.6*sstep(SPELLT.go+46,SPELLT.full+6,f));
    if(X.vis(c,sr)&&th>.004){const p=S.power(q,f),me=p?V.mul(p.c,p.I):[0,0,0],am=[.0045,.0050,.0095],d3=[0,0,0],di=[0,0,0];am[0]+=.006;am[1]+=.003;for(const b of lamps){if(b.p===q.c)continue;const v=V.sub(b.p,c),d2=V.dot(v,v),e=b.I*b.R*b.R/(d2+b.R*b.R*.6);for(let i=0;i<3;i++){d3[i]+=b.c[i]*e*.85;di[i]+=v[i]/Math.sqrt(d2+1)*e;}}
     const d=V.norm(V.sub(c,cam.pos)),r=V.norm(V.cross(d,[0,1,0])),fl=1.25*exp(-t*9)*sstep(0,.23,t);
     const us={...X.u,uG:[...c,sr],uX:r,uY:V.cross(r,d)};sm.bind([0,0,0,0]);gl.depthMask(false);gl.disable(gl.BLEND);this.ps.use({...us,uNoi:cloudTile(),uK:[th,.46,0,clamp(q.R*(1-exp(-K.k*T))/sr,.1,.85)],uL:me,uFl:V.mul([1,.80,.56],fl*(q.R/120)),uAm:am,uDi:V.norm(V.add(di,[0,1e-4,0])),uDc:d3,uOf:[q.seed*3+t*.012,q.seed*7.1-t*.018,q.seed*5.3+t*.009],uN:mi?5:12});this.q.draw();
     gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(vp[0],vp[1],vp[2],vp[3]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.pl.use({...us,uSm:sm.tex[0],uVp:[vp[2],vp[3]]});this.q.draw();}
    if(rel<=.002||T>K.life*1.15+K.tail||!X.vis([q.c[0],q.c[1]-T*K.sink*.5,q.c[2]],q.R*1.5+T*K.sink))continue;
    gl.blendFunc(gl.ONE,gl.ONE);const u={...base,...W_,uS:[0,T,q.R,q.seed],...(mi?{uPx:X.u.uPx*2.2}:{})},mk=mi?.8*mix(.25,1,sstep(0,.20,T)):1;this.pt.use({...u,uTq:[K.w,1.5*K.ti*rel*mk,rel,.5],uGr:[K.gr,0]});inst(this.t,K.n);this.ph.use({...u,uHq:[K.head*(mi?1.5:1),2.6*K.hi*rel*mk,rel,K.two],uTau:.5});inst(this.q,K.n);
    if(!mi){const k=(id,size,li,M,n)=>{this.pk.use({...u,uKq:[id,size*sqrt(q.R/120),li*rel,M],uTau:.5});inst(this.q,n*M);};
     if(T<.8)k(2,1.0,3.2,1,90);
     if(!q.own&&q.kind==='willow'&&T>.5)k(1,.55,1.5,4,K.n);
     if(!q.own&&q.kind!=='willow'&&T>K.life*.45)k(0,.62,2.4,q.kind==='palm'?16:6,K.n);}}
   gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.disable(gl.BLEND);},
  // the picture of the city lies in P.env already; what it was made of is still in the scene's own target
  shore(f,cam){const u=S.uni(f,1.0);if(!u.uBC[0]&&!u.uBC[1]&&!u.uBC[2])return;const P=POST,E=SCENES.E;P.env.bind();gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);fsq(this.pb,{uC0:E.rt.tex[0],uC1:E.rt.tex[1],uCamM:cam.w,uEye:cam.pos,uF:cam.F,uAsp:ASP,...u});gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.drawBuffers(P.env.at);}};
 if(!CITY.order.includes('shells')){CITY.order.push('shells');const g=GAP.under;GAP.under=function(f,cam){g.call(this,f,cam);if(f>4811.5&&!(JX&&JX.peek)&&CITY.part.shells.on)CITY.part.shells.shore(f,cam);};FIREW.barge.push(...SHELLS.barges().slice(2));}}
