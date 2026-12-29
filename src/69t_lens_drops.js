// ---------- the water: drops on the glass before the eye, and she gets wet ----------
// Laid on the finished drawing before the paint goes over it (paintPicture, 40_post.js), so the drops are painted like everything else. All of it is a pure function of the picture v of the finished film.
// A drop flies at the glass and bursts on it: a ragged sheet of water shoots out in fingers, throws small beads off, and draws together again into a drop (splash). That sits there and shrinks as it dries; heavy ones slip down and are driven outwards by the wind of the flight, a thin wet trail behind them. In every drop the picture stands upside down, as in a real one.
const LENSDROPS={on:true,
 // [picture, drops a picture, how large (0 fine spray, 1 heavy)]: from the first rain on, under the breaking wave, over the storm. When she climbs (from 2580 on) no more come, and the glass is dry within a second and a half
 FALL:[[2334,0,0],[2350,.35,.2],[2364,.9,.5],[2376,2.3,.9],[2425,2.1,1],[2470,1.6,.9],[2560,1.5,.8],[2576,1.2,.6],[2586,0,.3]],
 fall(v){const F=this.FALL;if(v<=F[0][0]||v>=F.at(-1)[0])return[0,0];let i=1;while(v>F[i][0])i++;const a=F[i-1],b=F[i],t=(v-a[0])/(b[0]-a[0]);return[mix(a[1],b[1],t),mix(a[2],b[2],t)];},
 h:(i,k)=>{const s=Math.sin(i*12.9898+k*78.233+7.7)*43758.5453;return s-Math.floor(s);},
 // heavy slaps of water: [picture, x, y, size]. Into the wave and under it, the crests of the storm
 HIT:[[2378,.60,.38,.027],[2393,-.66,-.36,.025],[2409,.64,-.44,.028],[2427,-.60,.42,.026],[2446,.70,.10,.025],[2468,-.68,-.10,.026],[2497,.58,-.46,.026],[2532,-.62,.36,.024],[2560,.62,.34,.024]],
 // every drop of the film once: when it lands, where, how large, how long it stays, how far it slips
 list(){if(this.L)return this.L;const L=[],h=this.h;let sum=0,i=0;for(let v=2334;v<2590;v+=.25){const[q,z]=this.fall(v);sum+=q*.25;while(sum>1){sum--;i++;const g=h(i,1),big=g>1-.16*z,mid=!big&&g>1-.52*z-.10,r=big?mix(.015,.024,h(i,2)):mid?mix(.0085,.0145,h(i,2)):mix(.0040,.0075,h(i,2));
   let x=(h(i,3)*2-1),y=(h(i,4)*2-1);if(r>.0085&&Math.hypot(x/.34,(y+.1)/.62)<1){const a=Math.atan2(y+.1,x)+.4*(h(i,5)-.5),k=1.05+.6*h(i,6);x=Math.cos(a)*.36*k;y=-.1+Math.sin(a)*.66*k;}   // the heavy ones leave her free
   L.push({b:v,x:x*1.02,y:clamp(y,-1.02,1.02),r,T:(big?62:mid?74:48)*(.7+.7*h(i,7)),sl:big?.35+.75*h(i,8):mid&&h(i,8)>.55?.16+.3*h(i,9):0,w:8+16*h(i,10),s:i});}}
  this.HIT.forEach(([b,x,y,r],n)=>L.push({b,x,y,r,T:80,sl:.75,w:22,s:5000+n*7,hit:1}));L.sort((a,b)=>a.b-b.b);
  for(const d of L)d.e=2590+32*h(d.s,33);for(const d of L)if(d.r>.0080){const q=k=>h(d.s,k+40);d.S=d.hit?17:d.r>.0148?12+3*q(0):7+3*q(0);d.R=d.r*(d.hit?3.5:d.r>.0148?mix(2.7,3.4,q(1)):mix(2.3,3.2,q(1)));d.A=mix(.55,.95,q(2));d.w=max(d.w,d.S+2);   // how long the burst takes, how far its sheet reaches, its fingers
   d.n=9+Math.floor(5*q(3));d.B=[];for(let j=0,m=d.hit?26:d.r>.0148?14:5;j<m;j++)d.B.push([(Math.floor(q(10+j)*d.n)+(q(60+j)-.5)*.5)/d.n*TAU,1.0+1.7*q(110+j)*q(160+j)+.4*q(210+j),d.r*(d.hit?.07+.17*q(260+j):.10+.17*q(260+j)),(d.hit?24:15)*(.6+.8*q(310+j))]);}
  return this.L=L;},
 // the burst of drop d, a pictures after it struck
 splash(d,a,T,W,R,z){if(a<0){const P=u=>[d.x*(1+.10*u),d.y*(1+.10*u)],A=P(a),B=P(a-.6);T.push(A[0],A[1],B[0],B[1],d.r*2*mix(.9,.35,-a/3),.34*(1+a/3),d.s,2);return;}   // still in the air, out of focus
  if(a<d.S){const g=1-Math.exp(-a*.95-.25),b=sstep(d.S*.28,d.S,a),am=d.A*sstep(-.6,1.6,a)*(1-sstep(d.S*.25,d.S*.72,a));W.push(d.x,d.y,mix(d.R*g,d.r*1.05,b),1-sstep(d.S*.62,d.S,a),d.s,d.n,am,3);}
  if(a<5){const m=d.hit?22:d.r>.0148?12:6,H=(j,c)=>this.h(d.s*3+j,c);for(let j=0;j<m;j++){const an=TAU*(j+H(j,81))/m,e=.55+1.5*H(j,82)*H(j,83),P=u=>{const l=d.R*2*e*(.25+.95*(1-Math.exp(-max(u,0)*.75)));return[d.x+Math.cos(an)*l/ASP,d.y+Math.sin(an)*l];},p=P(a),o=P(a-.55);T.push(o[0],o[1],p[0],p[1],d.r*mix(.10,.24,H(j,84)),.80*z*sstep(-.5,.4,a)*sstep(5,1.5,a),d.s,2);}}
  for(const[an,l,r,t]of d.B){if(a>t)continue;const P=u=>{const e=d.R*2*l*(1-Math.exp(-max(u,0)*.62));return[d.x+Math.cos(an)*e/ASP,d.y+Math.sin(an)*e-.0009*u*u*.5];},p=P(a),o=P(a-.8),k=z*sstep(0,1,a)*sstep(t,t*.6,a);if(a<4)T.push(o[0],o[1],p[0],p[1],r*.8,k*.8,d.s,1);R.push(p[0],p[1],r,k,an*9+d.s,0,0,0);}},
 // where drop d is a pictures after it landed. x, y: -1..1; it gives way in two or three soft pushes
 at(d,a){if(!d.sl)return[d.x,d.y];const u=clamp((a-d.w)/(d.T-d.w)),k=.42*sstep(0,.40,u)+.58*sstep(.36,1,u),o=[d.x*.55,-1+d.y*.12],l=Math.hypot(...o);return[d.x+o[0]/l*d.sl*k+.012*Math.sin(k*9+d.s),d.y+o[1]/l*d.sl*k];},
 rows(v){const R=[],T=[],W=[];for(const d of this.list()){const a=v-d.b,z=sstep(d.e,d.e-16,v);if(z<=0)continue;if(a<(d.S>10?-3:0)||a>d.T)continue;if(d.S&&a<d.S+30)this.splash(d,a,T,W,R,z);if(a<0)continue;const u=a/d.T,[x,y]=this.at(d,a),r=d.r*(1+.22*Math.exp(-a*.55)*Math.cos(a*1.5))*mix(1,.55,u*u)*mix(.4,1,z)*(d.S?.45+.55*sstep(d.S*.3,d.S*.9,a):sstep(-.6,1.6,a)),k=sstep(0,.5,z)*(d.S?sstep(d.S*.22,d.S*.6,a):sstep(0,1.5,a))*sstep(1,.84,u);
   if(d.sl)for(let i=0,n=9;i<n;i++){const p=this.at(d,a*i/n),q=this.at(d,a*(i+1)/n),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.004)continue;T.push(p[0],p[1],q[0],q[1],r*mix(.20,.62,(i+1)/n),k*.55*((i+1)/n)*sstep(1,.7,u),d.s,1);}
   R.push(x,y,d.sl?r*(1+.25*sstep(d.w,d.w+6,a)):r,k,d.s,d.sl?1:0,0,0);}return[T.concat(W),R];},
 // ---- she: how wet, before the storm itself darkens her (RAINX.soak, ASCENT)
 wet(v){const W=[[2336,0],[2364,.50],[2384,1],[2487,1]];if(v<=2336||v>=2487)return 0;let i=1;while(v>W[i][0])i++;const a=W[i-1],b=W[i];return mix(a[1],b[1],sstep(a[0],b[0],v))*(1-sstep(2384,2486,v));},
 shine:v=>sstep(2340,2384,v)*(1-sstep(2582,2622,v)),
 // water that runs off her: hem, shoes, bag, hair, tips of the straw. Short bright threads that fall behind
 DRIP:[[0,-.05,-.62,9],[.10,-.10,.86,7],[-.10,-.12,.98,6],[.03,-.14,1.12,6],[-.05,-.08,1.20,8],[.16,.02,.36,8],[-.16,.02,.38,8],[.0,.02,.44,9],[.12,-.08,.30,8],[-.12,-.08,.28,8],[.07,-.02,.62,9],[-.08,.0,.68,9],[.22,.02,.12,10],[-.22,.02,.14,10],[.05,-.12,1.05,7],[-.12,-.09,1.10,8],[.13,.60,.02,12],[-.13,.60,.03,12],[.07,.26,.26,11],[-.07,.26,.26,11],[.02,-.34,.10,8],[-.03,-.36,.14,8]],
 drips(v){const m=this.me,a=this.shine(v),R=[];if(!m||a<=.03)return R;const h=this.h;this.DRIP.forEach(([x,y,z,T],i)=>{for(let c=0;c<2;c++){const q=v/T+i*.618+c*.5,j=Math.floor(q),g=(q-j)*T,e=k=>h(i*31+j+c*977,k+20);if(e(0)>a*.9)continue;
   const p=[x+(e(1)-.5)*.14,y,z+(e(2)-.5)*.16],P=u=>{const w=M.pt(m.rel,p),k=max(-(w[2]+.040*u+.005*u*u),.3);return[(w[0]+(e(3)-.5)*.016*u)/k*m.F/ASP,(w[1]-.0062*u*u-.004*u)/k*m.F,k];},A=P(g),B=P(g+.42);R.push(A[0],A[1],B[0],B[1],max(.0046*m.F/A[2]*(.6+.7*e(4)),1.1/OH),.72*min(1,g/1.2)*sstep(min(T,9),min(T,9)*.5,g),i,2);}});return R;},
 draw(P,plate,v){const w=this.wet(v),s=this.shine(v),[T,R]=this.rows(v),D=this.drips(v);if(w<=0&&s<=0&&!R.length)return;
  const cp=P.lensCopy||=new RT(OW,OH);if(cp.w!==OW||cp.h!==OH)cp.alloc(OW,OH);const copy=()=>{cp.bind();gl.disable(gl.BLEND);fsq(P.copy,{uC:plate.tex[0]});plate.bind();};gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.depthMask(false);
  if(w>0||s>0){copy();fsq(this.pw||=new Prog('herwet',FS_HERWET),{uC:cp.tex[0],uHer:P.fg.tex[0],uW:w,uS:s,uPx:[1/OW,1/OH],uV:v,uZ:this.me?this.me.k:.3});}
  const put=a=>{if(!a.length)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);(this.pd||=new Prog('lensdrop',FS_LENSDROP,VS_LENSDROP)).use({uC:cp.tex[0],uAsp:ASP,uPx:1/OH});if(!this.va){this.vb=gl.createBuffer();this.va=gl.createVertexArray();gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1);}}
   gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,a.length/8);gl.bindVertexArray(null);gl.disable(gl.BLEND);};
  put(D);if(R.length){copy();put(T);put(R);}gl.depthMask(true);}};
// kind 3: a burst; iB: seed, number of fingers, how long they are
// iA: place (and end of a thread) -1..1, or place, radius, strength | iB: seed, kind (0 drop at rest, 1 trail or slipping drop, 2 water off her)
const VS_LENSDROP=`#version 300 es
precision highp float;layout(location=0)in vec4 iA;layout(location=1)in vec4 iB;uniform float uAsp,uPx;out vec2 q;flat out vec4 vD;flat out vec2 vC;flat out float vL;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,A=vec2(uAsp,1.);if(iB.w>2.5){float r=iA.z*2.;vC=iA.xy;vD=vec4(r,iA.w,iB.x,10.+iB.y);vL=iB.z;q=c*(1.2+iB.z);gl_Position=vec4(iA.xy+q*r/A,0.,1.);}
 else if(iB.w<.5){float r=iA.z*2.;vC=iA.xy;vD=vec4(r,iA.w,iB.x,iB.y);vL=0.;q=c*1.35;gl_Position=vec4(iA.xy+q*r/A,0.,1.);}
 else{vec2 a=iA.xy*A,b=iA.zw*A,d=b-a;float r=iB.x*(iB.w>1.5?1.:2.),l=length(d);d=l>1e-5?d/l:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);vC=vec2(l/r,0.);vD=vec4(r,iB.y,iB.z,iB.w+2.);vL=l/r;q=vec2(c.x,c.y>0.?l/r+1.:-1.);gl_Position=vec4((a+d*q.y*r+n*q.x*r)/A,0.,1.);}}`;
const FS_LENSDROP=`in vec2 q;flat in vec4 vD;flat in vec2 vC;flat in float vL;uniform sampler2D uC;uniform float uAsp,uPx;out vec4 o;
vec3 at(vec2 u){return texture(uC,clamp(u,.002,.998)).rgb;}
vec3 soft(vec2 u,float r){vec2 e=vec2(r/uAsp,r);return(at(u)*2.+at(u+e*vec2(.7,.3))+at(u+e*vec2(-.3,.7))+at(u+e*vec2(-.7,-.3))+at(u+e*vec2(.3,-.7)))/6.;}
// a sheet of water bursting on the glass: thin in the middle, thick along its torn edge, fingers shoot out of it. x: height, y: how far inside the edge
float sx(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
vec2 sheet(vec2 p){float s=vD.z,n=vD.w-10.,an=atan(p.y,p.x),d=length(p),c=floor(an/6.2831853*n+.5),e=.74+.10*sin(2.*an+s)+.06*sin(3.*an+s*2.3)+vL*(.045*sin(5.*an+s*4.)+.035*sin(8.*an+s*5.))-d;
 for(float j=-1.;j<2.;j++){float i=mod(c+j,n),g=fract(sin(i*12.9898+s*7.13)*43758.5453),g2=fract(g*57.31),g3=fract(g*913.7),a=(c+j+(g2-.5)*.7)/n*6.2831853;vec2 v=vec2(cos(a),sin(a));float L=.64+vL*(.14+.80*g*g),w=mix(.065,.115,g3)*(.55+.6*min(vL,.75));   // an arm of water with a bead at its end
  float t=clamp(dot(p,v),0.,L);e=sx(e,w*(1.-.45*t/L)-length(p-v*t),.20);e=sx(e,w*1.02-length(p-v*L),.06);}
 return vec2(smoothstep(0.,.10,e)*(.22+.78*exp(-(e-.09)*(e-.09)*90.))+.03*sin(d*15.-s)*smoothstep(.12,.4,e)*vL,e);}
void main(){vec2 uv=gl_FragCoord.xy/vec2(textureSize(uC,0));float k=vD.y;
 if(vD.w>9.5){vec2 h=sheet(q);if(h.y<0.)discard;const float E=.026;vec2 G=vec2(sheet(q+vec2(E,0.)).x-sheet(q-vec2(E,0.)).x,sheet(q+vec2(0.,E)).x-sheet(q-vec2(0.,E)).x)/(2.*E);G/=1.+.12*length(G);
  vec3 c=soft(uv+G*vD.x*.066/vec2(uAsp,1.),.003);float l=dot(G,vec2(.42,-.90));c*=1.+clamp(l*.060,-.36,.36);c+=vec3(.90,.96,1.)*((.07+.16*min(vL,.9))*h.x+.42*smoothstep(3.4,7.5,l))*(.30+.7*smoothstep(.04,.45,dot(c,vec3(.33))));
  c*=1.-.22*(1.-smoothstep(0.,.05,h.y));float a=k*smoothstep(0.,2.5*uPx/vD.x+.012,h.y)*mix(.62,1.,smoothstep(.12,.5,h.x));o=vec4(clamp(c,0.,1.)*a,a);return;}
 float aa=2.*uPx/vD.x*1.2;
 if(vD.w>1.5){float y=clamp(q.y,0.,vL),d=length(vec2(q.x,q.y-y));
  if(vD.w>3.5){float a=k*exp(-d*d*2.6);if(a<.01)discard;o=vec4(mix(soft(uv+vec2(0.,.03),.01)*1.25,vec3(.90,.95,1.),.62)*a,a);return;}   // off her
  // a wet trail: it bends what lies behind it a little to the side
  float h=sqrt(max(1.-d*d,0.));if(h<=0.)discard;float a=k*smoothstep(0.,.35,h);vec3 c=soft(uv-vec2(q.x*vD.x*.5/uAsp,0.),.002);c*=1.+.16*(1.-smoothstep(0.,.5,abs(q.x-.45)))-.14*(1.-smoothstep(0.,.5,abs(q.x+.55)));o=vec4(c*a,a);return;}
 float s=vD.z,an=atan(q.y,q.x),R=1.+.13*sin(2.*an+s)+.075*sin(3.*an+s*2.3)+.03*sin(5.*an+s*4.1)+(vD.w>.5?.10*sin(an):0.);vec2 p=q/R;float d=length(p);if(d>1.+aa)discard;
 float h=sqrt(max(1.-d*d,0.)),big=smoothstep(.012,.05,vD.x);
 // the whole view upside down in the drop, denser towards its rim
 vec2 ce=vC*.5+.5,e=p*(.55+.9*d*d*d);vec2 u=mix(uv-p*(1.-h)*vD.x*1.1/vec2(uAsp,1.),ce-e*vec2(.24,.32)*(.6+big),.55+.45*big);vec3 c=soft(u,mix(.004,.010,big));
 float rim=smoothstep(.55,1.,d);c*=mix(1.38,.76,smoothstep(-.85,.75,p.y+.12*sin(p.x*3.+s)));c*=1.-.29*rim*(.6+.4*p.y);c+=(.05+.12*dot(c,vec3(.3,.55,.15)))*smoothstep(-.35,-.8,p.y)*smoothstep(1.,.80,d);
 vec2 g=p-vec2(-.30+.16*sin(s*1.7),.44+.08*sin(s*2.9));c+=vec3(.95,.98,1.)*(.38+.20*sin(s*5.1))*smoothstep(.24,.06,length(g*vec2(1.,1.9+.5*sin(s))))*(.35+.65*smoothstep(.05,.5,dot(c,vec3(.33))));
 float a=k*(1.-smoothstep(1.-aa,1.+aa,d));o=vec4(clamp(c,0.,1.)*a,a);}`;
// wet through: cloth, hair and straw darker and fuller in colour; on the edges that look up lies a thin line of light, and small lights run down over the folds
const FS_HERWET=`in vec2 uv;uniform sampler2D uC,uHer;uniform float uW,uS,uV,uZ;uniform vec2 uPx;out vec4 o;float al(vec2 d){return texture(uHer,uv+d).a;}
void main(){vec3 c=texture(uC,uv).rgb;float her=al(vec2(0.));if(her<.01){o=vec4(c,1.);return;}vec3 K=vec3(.3,.55,.15);float l=dot(c,K);vec3 w=mix(vec3(l),c,1.22)*mix(.56,.72,smoothstep(.45,.9,l));w=max(w,0.);
 c=mix(c,w,uW*her);float r=.012*uZ,up=1.-al(vec2(0.,r)),lo=smoothstep(.02,.16,dot(texture(uC,uv).rgb-texture(uC,uv+vec2(r*.5,-r*1.1)).rgb,K));
 c+=vec3(.80,.90,1.)*uS*her*(.26*up*al(vec2(0.,-r))+.17*lo*smoothstep(.12,.45,l))*(.35+l);o=vec4(clamp(c,0.,1.),1.);}`;
{const own=journeyRider;journeyRider=function(it){own(it);if(it&&it.cam&&it.cam.w&&!(JX&&JX.peek)){const rel=M.mul(M.invRigid(it.cam.w),it.m),w=M.pt(rel,[0,.3,.1]);LENSDROPS.me={rel,F:it.cam.F,k:it.cam.F/max(-w[2],.3)};}};}
