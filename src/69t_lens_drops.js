// ---------- the water: drops on the glass before the eye, and she gets wet ----------
// Laid on the finished drawing before the paint goes over it (paintPicture, 40_post.js), so the drops are painted like everything else. All of it is a pure function of the picture v of the finished film.
// A drop hits the glass, swells for a moment, then sits there and shrinks as it dries; heavy ones slip down and are driven outwards by the wind of the flight, a thin wet trail behind them. In every drop the picture stands upside down, as in a real one.
const LENSDROPS={on:true,
 // [picture, drops a picture, how large (0 fine spray, 1 heavy)]: low over the sea behind her broom, along the ships, first rain, under the breaking wave, the storm, wet mist in the cloud; over the clouds the glass dries
 FALL:[[1938,0,0],[1956,.95,.25],[2010,1.0,.3],[2060,.60,.3],[2120,.35,.2],[2170,.60,.4],[2215,.16,.1],[2270,.10,.1],[2310,.50,.4],[2362,.95,.6],[2376,3.0,1.1],[2425,2.8,1.2],[2470,1.8,.95],[2560,1.6,.85],[2625,1.3,.7],[2662,.7,.3],[2688,0,.2]],
 fall(v){const F=this.FALL;if(v<=F[0][0]||v>=F.at(-1)[0])return[0,0];let i=1;while(v>F[i][0])i++;const a=F[i-1],b=F[i],t=(v-a[0])/(b[0]-a[0]);return[mix(a[1],b[1],t),mix(a[2],b[2],t)];},
 h:(i,k)=>{const s=Math.sin(i*12.9898+k*78.233+7.7)*43758.5453;return s-Math.floor(s);},
 // every drop of the film once: when it lands, where, how large, how long it stays, how far it slips
 list(){if(this.L)return this.L;const L=[],h=this.h;let sum=0,i=0;for(let v=1938;v<2690;v+=.25){const[q,z]=this.fall(v);sum+=q*.25;while(sum>1){sum--;i++;const g=h(i,1),big=g>1-.16*z,mid=!big&&g>1-.52*z-.10,r=big?mix(.026,.046,h(i,2)):mid?mix(.012,.024,h(i,2)):mix(.0045,.010,h(i,2));
   let x=(h(i,3)*2-1),y=(h(i,4)*2-1);if(r>.012&&Math.hypot(x/.34,(y+.1)/.62)<1){const a=Math.atan2(y+.1,x)+.4*(h(i,5)-.5),k=1.05+.6*h(i,6);x=Math.cos(a)*.36*k;y=-.1+Math.sin(a)*.66*k;}   // the heavy ones leave her free
   L.push({b:v,x:x*1.02,y:clamp(y,-1.02,1.02),r,T:(big?62:mid?74:48)*(.7+.7*h(i,7)),sl:big?.35+.75*h(i,8):mid&&h(i,8)>.55?.16+.3*h(i,9):0,w:8+16*h(i,10),s:i});}}return this.L=L;},
 // where drop d is a pictures after it landed. x, y: -1..1; it gives way in two or three soft pushes
 at(d,a){if(!d.sl)return[d.x,d.y];const u=clamp((a-d.w)/(d.T-d.w)),k=.42*sstep(0,.40,u)+.58*sstep(.36,1,u),o=[d.x*.55,-1+d.y*.12],l=Math.hypot(...o);return[d.x+o[0]/l*d.sl*k+.012*Math.sin(k*9+d.s),d.y+o[1]/l*d.sl*k];},
 rows(v){const R=[],T=[];for(const d of this.list()){const a=v-d.b;if(a<0||a>d.T)continue;const u=a/d.T,[x,y]=this.at(d,a),r=d.r*(1+.22*Math.exp(-a*.55)*Math.cos(a*1.5))*mix(1,.55,u*u)*sstep(-.6,1.6,a),k=sstep(0,1.5,a)*sstep(1,.84,u);
   if(d.sl)for(let i=0,n=9;i<n;i++){const p=this.at(d,a*i/n),q=this.at(d,a*(i+1)/n),l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.004)continue;T.push(p[0],p[1],q[0],q[1],r*mix(.20,.62,(i+1)/n),k*.55*((i+1)/n)*sstep(1,.7,u),d.s,1);}
   R.push(x,y,d.sl?r*(1+.25*sstep(d.w,d.w+6,a)):r,k,d.s,d.sl?1:0,0,0);}return[T,R];},
 // ---- she: how wet, before the storm itself darkens her (RAINX.soak, ASCENT)
 wet(v){const W=[[1950,0],[2010,.42],[2060,.62],[2200,.62],[2290,.55],[2362,.72],[2384,1],[2487,1]];if(v<=1950||v>=2487)return 0;let i=1;while(v>W[i][0])i++;const a=W[i-1],b=W[i];return mix(a[1],b[1],sstep(a[0],b[0],v))*(1-sstep(2384,2486,v));},
 shine:v=>sstep(1965,2030,v)*(1-.35*sstep(2080,2300,v)*(1-sstep(2350,2385,v)))*(1-sstep(2690,2790,v)),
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
// iA: place (and end of a thread) -1..1, or place, radius, strength | iB: seed, kind (0 drop at rest, 1 trail or slipping drop, 2 water off her)
const VS_LENSDROP=`#version 300 es
precision highp float;layout(location=0)in vec4 iA;layout(location=1)in vec4 iB;uniform float uAsp,uPx;out vec2 q;flat out vec4 vD;flat out vec2 vC;flat out float vL;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.,A=vec2(uAsp,1.);if(iB.w<.5){float r=iA.z*2.;vC=iA.xy;vD=vec4(r,iA.w,iB.x,iB.y);vL=0.;q=c*1.35;gl_Position=vec4(iA.xy+q*r/A,0.,1.);}
 else{vec2 a=iA.xy*A,b=iA.zw*A,d=b-a;float r=iB.x*(iB.w>1.5?1.:2.),l=length(d);d=l>1e-5?d/l:vec2(0.,1.);vec2 n=vec2(-d.y,d.x);vC=vec2(l/r,0.);vD=vec4(r,iB.y,iB.z,iB.w+2.);vL=l/r;q=vec2(c.x,c.y>0.?l/r+1.:-1.);gl_Position=vec4((a+d*q.y*r+n*q.x*r)/A,0.,1.);}}`;
const FS_LENSDROP=`in vec2 q;flat in vec4 vD;flat in vec2 vC;flat in float vL;uniform sampler2D uC;uniform float uAsp,uPx;out vec4 o;
vec3 at(vec2 u){return texture(uC,clamp(u,.002,.998)).rgb;}
vec3 soft(vec2 u,float r){vec2 e=vec2(r/uAsp,r);return(at(u)*2.+at(u+e*vec2(.7,.3))+at(u+e*vec2(-.3,.7))+at(u+e*vec2(-.7,-.3))+at(u+e*vec2(.3,-.7)))/6.;}
void main(){vec2 uv=gl_FragCoord.xy/vec2(textureSize(uC,0));float k=vD.y,aa=2.*uPx/vD.x*1.2;
 if(vD.w>1.5){float y=clamp(q.y,0.,vL),d=length(vec2(q.x,q.y-y));
  if(vD.w>3.5){float a=k*exp(-d*d*2.6);if(a<.01)discard;o=vec4(mix(soft(uv+vec2(0.,.03),.01)*1.25,vec3(.90,.95,1.),.62)*a,a);return;}   // off her
  // a wet trail: it bends what lies behind it a little to the side
  float h=sqrt(max(1.-d*d,0.));if(h<=0.)discard;float a=k*smoothstep(0.,.35,h);vec3 c=soft(uv-vec2(q.x*vD.x*.5/uAsp,0.),.002);c*=1.+.16*(1.-smoothstep(0.,.5,abs(q.x-.45)))-.14*(1.-smoothstep(0.,.5,abs(q.x+.55)));o=vec4(c*a,a);return;}
 float s=vD.z,an=atan(q.y,q.x),R=1.+.13*sin(2.*an+s)+.075*sin(3.*an+s*2.3)+.03*sin(5.*an+s*4.1)+(vD.w>.5?.10*sin(an):0.);vec2 p=q/R;float d=length(p);if(d>1.+aa)discard;
 float h=sqrt(max(1.-d*d,0.)),big=smoothstep(.012,.05,vD.x);
 // the whole view upside down in the drop, denser towards its rim
 vec2 ce=vC*.5+.5,e=p*(.55+.9*d*d*d);vec2 u=mix(uv-p*(1.-h)*vD.x*1.1/vec2(uAsp,1.),ce-e*vec2(.24,.32)*(.6+big),.55+.45*big);vec3 c=soft(u,mix(.004,.010,big));
 float rim=smoothstep(.55,1.,d);c*=mix(1.42,.60,smoothstep(-.85,.75,p.y+.12*sin(p.x*3.+s)));c*=1.-.42*rim*(.6+.4*p.y);c+=(.05+.12*dot(c,vec3(.3,.55,.15)))*smoothstep(-.35,-.8,p.y)*smoothstep(1.,.80,d);
 vec2 g=p-vec2(-.30+.16*sin(s*1.7),.44+.08*sin(s*2.9));c+=vec3(.95,.98,1.)*(.38+.20*sin(s*5.1))*smoothstep(.24,.06,length(g*vec2(1.,1.9+.5*sin(s))))*(.35+.65*smoothstep(.05,.5,dot(c,vec3(.33))));
 float a=k*(1.-smoothstep(1.-aa,1.+aa,d));o=vec4(clamp(c,0.,1.)*a,a);}`;
// wet through: cloth, hair and straw darker and fuller in colour; on the edges that look up lies a thin line of light, and small lights run down over the folds
const FS_HERWET=`in vec2 uv;uniform sampler2D uC,uHer;uniform float uW,uS,uV,uZ;uniform vec2 uPx;out vec4 o;float al(vec2 d){return texture(uHer,uv+d).a;}
void main(){vec3 c=texture(uC,uv).rgb;float her=al(vec2(0.));if(her<.01){o=vec4(c,1.);return;}vec3 K=vec3(.3,.55,.15);float l=dot(c,K);vec3 w=mix(vec3(l),c,1.22)*mix(.56,.72,smoothstep(.45,.9,l));w=max(w,0.);
 c=mix(c,w,uW*her);float r=.012*uZ,up=1.-al(vec2(0.,r)),lo=smoothstep(.02,.16,dot(texture(uC,uv).rgb-texture(uC,uv+vec2(r*.5,-r*1.1)).rgb,K));
 c+=vec3(.80,.90,1.)*uS*her*(.26*up*al(vec2(0.,-r))+.17*lo*smoothstep(.12,.45,l))*(.35+l);o=vec4(clamp(c,0.,1.),1.);}`;
{const own=journeyRider;journeyRider=function(it){own(it);if(it&&it.cam&&it.cam.w&&!(JX&&JX.peek)){const rel=M.mul(M.invRigid(it.cam.w),it.m),w=M.pt(rel,[0,.3,.1]);LENSDROPS.me={rel,F:it.cam.F,k:it.cam.F/max(-w[2],.3)};}};}
