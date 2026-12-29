// ---------- Shot I: steam train on a steel viaduct above misty cedar mountains ----------
// Drawn in the train frame (x right, y up from the rail top, z backwards, 0 = back wall of the cab). The landscape and the viaduct are kept in "world" metres and slide backwards
// with the even speed of the train; nothing else about them, the mist or the train depends on the frame. Camera path, train size, viaduct spacing and ridge lines were measured in the clip.
const IF=2.367,IV=16,IL=7.64,IZC=IL-.78,iShift=f=>IV*(f-2258)/30+13.8,iTr=[IL,1,0,1],ISUN=V.norm([.36,.87,-.34]);
// ---- landscape: height of the tree tops from crest polylines [x,z,y]; a = slope near the crest (parabolic over the width w), b = slope further down
const IRID=[
 {p:[[30,-300,20],[-10,-288,22],[-85,-275,6],[-115,-220,-18],[-142,-150,-42]],a:.14,b:.42,w:38},
 {p:[[-6,-278,6],[21,-257,-5],[34,-247,-14],[43,-238,-20],[54,-226,-26],[68,-204,-38],[84,-176,-52]],a:.24,b:.40,w:18},
 {p:[[34,-85,-29],[38,-128,-22],[52,-150,-28]],a:.30,b:.45,w:12},
 {p:[[-150,-505,12],[-100,-530,42],[-60,-535,52],[-16,-530,57],[28,-541,62],[53,-549,69],[77,-553,79],[102,-548,79],[116,-546,70],[139,-524,46],[158,-500,28],[215,-505,24],[300,-520,20],[380,-540,14]],a:.36,b:.44,w:30},
 {p:[[-690,-470,150],[-640,-590,190],[-560,-690,215],[-470,-740,222],[-400,-765,214],[-355,-790,203],[-302,-805,177],[-263,-817,158],[-220,-827,140],[-178,-836,120],[-134,-842,105],[-98,-846,104],[-34,-850,106],[30,-856,98],[120,-880,80]],a:.4,b:.50,w:40},
 {p:[[-112,-152,16],[-135,-140,34],[-170,-110,52],[-230,-60,70]],a:.30,b:.55,w:14},
 {p:[[250,-1210,120],[329,-1193,142],[400,-1170,144],[477,-1155,108],[560,-1130,100]],a:.3,b:.42,w:60}];
function iSeg(r,x,z){let b=1e18,h=0;const p=r.p;for(let i=0;i<p.length-1;i++){const[ax,az,ay]=p[i],[bx,bz,by]=p[i+1],ex=bx-ax,ez=bz-az,t=clamp(((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)),dx=x-ax-ex*t,dz=z-az-ez*t,d=dx*dx+dz*dz;if(d<b){b=d;h=ay+(by-ay)*t;}}const d=sqrt(b);return h-(d<r.w?r.a*d*d/(2*r.w):r.a*r.w*.5+(d-r.w)*r.b);}
function iTop(x,z){let s=0;const k=4;for(const r of IRID)s+=exp(iSeg(r,x,z)/k);const n=(noise3(x/95+3,1.7,z/95)-.5)*20+(noise3(x/38,5.3,z/38)-.5)*9+(noise3(x/15,9.1,z/15)-.5)*3.5;return k*Math.log(s*exp(n*.42/k)+exp((-46+n*.55)/k));}
// the one flight only: 1 once she dives beside the viaduct; mist close to her is then thin enough to see the wood through it
const iNr=f=>JOURNEY?sstep(2346,2374,f):0;
const IG={x0:-700,z0:-1300,s:5,nx:262,nz:268};
// how far the left end of the blue mountain is lowered (m): open sky above the train in the views from the left
const iLow=95,G_LOW=`float low(vec3 p){float t=smoothstep(-90.,-435.,p.x);return t*smoothstep(-430.,-600.,p.z)*uLow;}`;
function iGrid(){const{x0,z0,s,nx,nz}=IG,g=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)g[j*nx+i]=iTop(x0+i*s,z0+j*s);
 return(x,z)=>{const u=clamp((x-x0)/s,0,nx-1.001),v=clamp((z-z0)/s,0,nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*nx+i;return mix(mix(g[o],g[o+1],a),mix(g[o+nx],g[o+nx+1],a),b);};}
const iCurve=z=>{const q=max(0,-z-90);return-2.7e-4*q*q;}; // the far end of the viaduct bends to the left
// mist in the landscape: [near the ground (scale 5 m), filling the valley (scale 10 m)] as optical depth at the ground
// patches [x,z,radius,depth] were measured in the clip (mean mist cover of the valley on a 10 m grid); noise breaks them into wisps
const IPAT=[[-225,-545,20,2.4],[-205,-605,20,2.14],[215,-405,30,1.56],[-225,-545,30,1.27],[255,-445,20,1.43],[125,-215,45,.8],[45,-145,65,.53],[-185,-625,20,.92],[275,-475,20,.92],[195,-385,20,.89],[-215,-575,20,.88],[-75,-465,20,.86],[-15,-65,30,.61],[235,-345,30,.58],[-95,-505,20,.69],[235,-425,20,.68],[-155,-645,20,.63],[-25,-785,20,.62],[135,-255,20,.58],[-125,-265,20,.55],[-215,-525,20,.48],[185,-235,30,.37],[65,-195,20,.42],[-35,-115,45,.26],[-15,-25,20,.4],[235,-295,20,.38],[265,-485,30,.3],[105,-145,30,.3],[-5,-525,20,.36],[-5,-795,20,.33],[215,-365,20,.31],[-115,-515,20,.31],[-215,-585,20,.31],[-65,-455,20,.29],[-35,-255,20,.28],[-245,-525,20,.28],[-185,-425,20,.27],[-145,-635,20,.26],[185,-395,20,.25],[45,-135,20,.25],[-85,-485,20,.25],[235,-435,20,.24],[225,-265,20,.24],[-195,-625,20,.23],[-85,-135,20,.23],[-115,-265,20,.22],[-25,-505,20,.21],[-75,-175,20,.21],[315,-465,20,.2],[-15,-145,20,.2],[265,-375,20,.18],[155,-245,20,.18],[235,-315,20,.18],[-45,-775,20,.17],[-115,-465,20,.16]];
// banks: where mist gathers in the valleys, 0-1, with clear forest between them
const IBK=[5,.4,3.1],iBank=(x,z)=>sstep(.47,.60,noise3(x/74+IBK[0],IBK[1],z/92)*.62+noise3(x/31,IBK[2],z/38)*.38);
function iMist(x,z,T){const n=noise3(x/52,2.2+T/15,z/52)*.44+noise3(x/24,7.9+T/9,z/24)*.36+noise3(x/11,3.3+T/6,z/11)*.20,d=Math.hypot(x,z+60),lo=sstep(-6,-34,T);let c=.10*lo+.10*sstep(300,700,d);for(const p of IPAT){const q=((x-p[0])**2+(z-p[1])**2)/(p[2]*p[2]);if(q<6)c+=p[3]*exp(-q);}
 // the valley floor below the viaduct lies in pale mist
 const u=(x-iCurve(z))/30,ax=exp(-u*u)*sstep(-262,-225,z)*sstep(-24,-40,T);
 const top=mix(-62,-37,sstep(150,420,d))+(n-.5)*16,v=min(3.2,exp(-(T-9-top)/6.5))*(.09+1.1*iBank(x,z))*(.5+.9*n);c*=mix(1,.45,sstep(20,80,x));c*=1-.80*sstep(-26,-4,T)*sstep(200,320,d);return[min(1.,c*mix(.95,.92,sstep(20,120,x)))*mix(3.7,3.3,sstep(20,120,x))*sstep(mix(.45,.50,sstep(20,120,x)),mix(.64,.65,sstep(20,120,x)),n)+1.2*ax,min(5,v*.75)];}
// groups of tall dark conifers that stand out of the mist and patches of yellow-green bamboo, [x,z,radius,(height)], places measured in the clip; elsewhere noise sets the groups
const IGD=[[23,-149,5.5],[17,-147,4.5],[13,-128,4.5,.8],[16,-119,4.5,.8],[30,-119,5.5,.8],[36,-108,5,.9],[27,-184,6],[37,-181,5],[21,-190,7],[36,-161,6],[42,-157,5],[31,-180,5],[38,-181,4],[15,-87,5],[19,-92,5],[24,-85,5],[29,-84,4.5],[36,-84,6],[16,-76,4.5],[29,-71,5],[49,-100,7],[67,-120,9],[-35,-80,5],[-40,-83,5],[-33,-113,6],[-41,-108,5],[-42,-96,4.5],[-42,-128,7],[-49,-124,6],[-28,-121,5],[-21,-88,5],[-32,-88,4.5],[-18,-126,5]];
const IGY=[[8,-184,8,.7],[14,-177,6,.7],[4,-178,6,.6],[10,-148,4.5],[4,-144,4.5,.9],[29,-173,5.5],[35,-159,5],[-55,-98,10],[-29,-148,8],[-19,-144,6],[93,-156,10],[60,-121,6]];
const iNear=(L,x,z)=>{let m=0;for(const p of L){const q=((x-p[0])**2+(z-p[1])**2)/(p[2]*p[2]);if(q<4)m=max(m,exp(-q*q)*(p[3]||1));}return m;};
// cover of the land by mist (0-1) from the map in 36_b_mist.js, 0 where the clip does not show the place
const iMW=(()=>{const ch='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';return Float32Array.from(IMW.v,c=>ch.indexOf(c)/63);})(),iWet=(x,z)=>{const u=(x-IMW.x0)/IMW.s-.5,v=(z-IMW.z0)/IMW.s-.5;if(u<0||v<0||u>IMW.nx-1.01||v>IMW.nz-1.01)return 0;const i=u|0,j=v|0,a=u-i,b=v-j,g=(i,j)=>{const o=(j*IMW.nx+i)*2;return iMW[o]*iMW[o+1];};return mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b);};
const iSurv=(x,z)=>sstep(-75,-55,x)*(1-sstep(70,95,x))*sstep(-212,-200,z),iClump=(x,z)=>mix(.8*sstep(.52,.62,noise3(x/34+5,12.7,z/34)),iNear(IGD,x,z),iSurv(x,z));
// ---- viaduct: one bay (13.8 m) built from bars; vertex = pos, normal, [material, light, u, v]
function iBay(){const v=[],ix=[],L=13.8;
 const bar=(A,B,w,d,mat,lt=[1,1],up=[0,0,1],caps=false,uv=1)=>{const a=V.norm(V.sub(B,A)),s=V.norm(V.cross(a,abs(V.dot(a,V.norm(up)))>.95?[1,0,0]:up)),u=V.cross(s,a),l=V.len(V.sub(B,A)),n0=v.length/10,c=[[s,1,w,d,u],[u,1,d,w,s],[s,-1,w,d,u],[u,-1,d,w,s]];
  for(const[n,sg,hn,ht,q]of c){const N=V.mul(n,sg),o=v.length/10;for(const[P,k,e]of[[A,0,lt[0]],[B,l,lt[1]]])for(const r of[-1,1]){const p=V.add(P,V.add(V.mul(N,hn/2),V.mul(q,r*ht/2)));v.push(...p,...N,mat,e,r*.5+.5,k*uv/ht);}
   const f=V.dot(V.cross(V.sub(v.slice((o+1)*10,(o+1)*10+3),v.slice(o*10,o*10+3)),V.sub(v.slice((o+2)*10,(o+2)*10+3),v.slice(o*10,o*10+3))),N)>0;ix.push(...(f?[o,o+1,o+2,o+1,o+3,o+2]:[o,o+2,o+1,o+1,o+2,o+3]));}
  if(caps)for(const[P,sg,e]of[[A,-1,lt[0]],[B,1,lt[1]]]){const o=v.length/10;for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])v.push(...V.add(P,V.add(V.mul(s,i*w/2),V.mul(u,j*d/2))),...V.mul(a,sg),mat,e,i*.5+.5,j*.5+.5);ix.push(o,o+1,o+2,o+1,o+3,o+2);}};
 const R=rng(77),xl=y=>1.9+.16*(-2-y);
 // track: sleepers, rails, guard timbers
 for(let i=0;i<24;i++){const z=-(i+.5)*L/24+(R()-.5)*.05,e=(R()-.5)*.10,y=-.30+(R()-.5)*.02;bar([-2.22+e,y,z],[2.22+e+(R()-.5)*.08,y,z],.36,.21,2,[1,1],[0,1,0],true,.21);}
 for(const s of[-1,1]){bar([s*.825,-.035,0],[s*.825,-.035,-L],.074,.07,3,[1,1],[0,1,0]);bar([s*.825,-.115,0],[s*.825,-.115,-L],.020,.10,4,[.6,.6],[0,1,0]);bar([s*.825,-.175,0],[s*.825,-.175,-L],.14,.02,4,[.7,.7],[0,1,0]);
  if(s<0)bar([s*1.62,-.14,0],[s*1.62,-.14,-L],.17,.13,2,[1,1],[0,1,0],false,.13);else{bar([1.68,-.085,0],[1.68,-.085,-L],.085,.075,8,[1,1],[0,1,0]);bar([1.68,-.150,0],[1.68,-.150,-L],.024,.10,4,[1,1],[0,1,0]);bar([1.68,-.190,0],[1.68,-.190,-L],.17,.022,4,[1,1],[0,1,0]);}bar([s*.52,-.155,0],[s*.52,-.155,-L],.05,.08,4,[.8,.8],[0,1,0]);
  // plate girders with flanges and stiffeners
  const x=s*1.9;bar([x,-.45,0],[x,-.45,-L],.46,.05,0,[.8,.8],[0,1,0]);bar([x,-2.10,0],[x,-2.10,-L],.46,.05,0,[.8,.8],[0,1,0]);bar([x,-1.27,0],[x,-1.27,-L],.03,1.62,5,[1,1],[0,1,0]);for(let i=0;i<10;i++){const z=-(i+.25)*L/10;bar([x+s*.10,-.48,z],[x+s*.10,-2.07,z],.19,.03,0,[.9,.8]);bar([x+s*.03,-.48,z-.06],[x+s*.03,-2.07,z-.06],.03,.12,0,[.9,.8]);}
  bar([x+s*.02,-.62,0],[x+s*.02,-.62,-L],.05,.14,0,[.9,.9],[0,1,0]);bar([x+s*.02,-1.95,0],[x+s*.02,-1.95,-L],.05,.14,0,[.9,.9],[0,1,0]);}
 for(let i=0;i<3;i++){const z=-(i+.5)*L/3;bar([-1.88,-.6,z],[1.88,-2.0,z],.10,.10,0,[.35,.35]);bar([-1.88,-2.0,z],[1.88,-.6,z],.10,.10,0,[.35,.35]);bar([-1.88,-2.03,z],[1.88,-2.03,z],.12,.12,0,[.35,.35]);}
 for(let k=0;k<2;k++)bar([k?-1.88:1.88,-2.04,-k*L/2],[k?1.88:-1.88,-2.04,-(k+1)*L/2],.10,.10,0,[.35,.35]);
 bar([0,-.44,0],[0,-.44,-L],3.5,.03,7,[1,1],[0,1,0]);
 // pipes along the right side and a cable on the left
 for(const[x,y,r,m]of[[2.46,-.60,.085,6],[2.40,-1.72,.05,6],[-2.36,-.72,.05,0]]){for(let k=0;k<6;k++){const a=k*PI/3,b=(k+1)*PI/3,o=v.length/10;for(const z of[0,-L])for(const q of[a,b])v.push(x+cos(q)*r,y+sin(q)*r,z,cos(q),sin(q),0,m,1,0,z);ix.push(o,o+1,o+2,o+1,o+3,o+2);}for(let i=0;i<4;i++){const z=-(i+.5)*L/4;bar([x-Math.sign(x)*.45,y-.13,z],[x+Math.sign(x)*.1,y-.13,z],.05,.05,0,[1,1]);}}
 // bent at z = 0: battered outer legs, inner posts, struts and cross bracing
 const lv=[-2.12,-13,-26,-39,-60];
 for(const s of[-1,1]){for(let i=0;i<4;i++)bar([s*xl(lv[i]),lv[i],0],[s*xl(lv[i+1]),lv[i+1],0],.44,.40,i%2?1:0,[i?1:.8,1],[0,0,1],false);
  /* the inner posts begin at the strut above them: their upper ends stood free in the air (film 690-710) */bar([s*(1.3-(xl(-13)-1.3)/5.8*5.08),-2.12,0],[s*xl(-13),-13,0],.34,.30,0,[.5,1]);bar([s*(1.7-(xl(-26)-1.7)/6*7),-13,0],[s*xl(-26),-26,0],.30,.26,0,[.9,1]);
  // longitudinal struts and diagonals in the plane of the legs
  for(const y of[-13,-26])bar([s*xl(y),y,0],[s*xl(y),y,-L],.26,.30,1,[1,1],[0,1,0]);bar([s*xl(-2.3),-2.3,0],[s*xl(-13),-13,-L],.20,.20,1,[.8,1]);bar([s*xl(-13),-13,0],[s*xl(-2.3),-2.3,-L],.20,.20,1,[1,.8]);bar([s*xl(-13),-13,0],[s*xl(-26),-26,-L],.18,.18,1);bar([s*xl(-26),-26,0],[s*xl(-13),-13,-L],.18,.18,1);
  }
 for(let i=1;i<4;i++)bar([-xl(lv[i]),lv[i],0],[xl(lv[i]),lv[i],0],.34,.32,i==1?0:1,[1,1],[0,0,1]);
 for(let i=0;i<3;i++)for(const s of[-1,1])bar([s*xl(lv[i]),lv[i],.05],[-s*xl(lv[i+1]),lv[i+1],.05],.16,.16,1,[i?1:.55,1]);
 return new Mesh(new Float32Array(v),[3,3,4],ix,new Float32Array(Array.from({length:26},(_,k)=>.2-13.8*(k-4))),[1]);}
// ---- shared shader parts: haze, valley mist, sun shadow of the train
const G_ID=G_NOISE+G_D+`vec3 D(int r,int g,int b){return D(float(r),float(g),float(b));}
`;
const G_IM=G_ID+G_LVSUN+G_LEAF_PAINT+`uniform vec3 uHz,uMs,uMv,uSunD,uSunC;uniform float uSh;uniform sampler2DShadow uTS;uniform mat4 uTM;
// distance haze, then mist: thin mist in front of the dark forest looks teal, thick mist white
vec3 haze(vec3 c,float d,float m){c=mix(uHz,leafPaint(c),exp(-d*.00042-.0000014*d*d));float t=1.-exp(-m);return mix(c,mix(uMv,uMs,smoothstep(.15,.85,t)),t);}
float tsh(vec3 p,float r){vec3 s=(uTM*vec4(p,1.)).xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),v=0.;for(int i=0;i<5;i++){float f=sqrt((float(i)+.5)/5.),b=a+float(i)*2.4;v+=texture(uTS,vec3(s.xy+vec2(cos(b),sin(b)*2.)*f*r,s.z-.0012));}return v/5.;}
`;
const G_IV=`vec2 vel(vec4 a,vec4 b){return b.w<.05?vec2(0.):clamp((a.xy/a.w-b.xy/b.w)*.5,-1.,1.);}
`;
// sparks out of the chimney (the journey only): each rises with the blast, is carried back over the train and dies
const VS_ISPK=`#version 300 es
precision highp float;layout(location=0)in vec4 a;uniform mat4 uVP;uniform vec3 uEye;uniform float uT,uK;out vec2 vQ;out vec3 vP;out float vA;
float h(float n){return fract(sin(n*91.7)*43758.5453);}
void main(){float id=a.x,life=.7+1.1*h(id),x=uT/life+h(id+.3),n=floor(x),g=(x-n)*life,q=id+n*17.;
 vec3 v0=vec3((h(q+1.)-.5)*3.-1.2,5.5+3.*h(q+2.),3.+5.*h(q+3.)),p=vec3(0.,5.05,-17.75)+v0*g+vec3(sin(g*7.+q),-1.9*g*g+sin(g*9.+q*3.)*.12,2.6*g*g),v=v0+vec3(0.,-3.8*g,5.2*g);
 vec3 e=normalize(uEye-p),u=v*.028,s=normalize(cross(u,e))*(.022+.018*h(q+4.))*max(1.,length(uEye-p)/22.);
 vP=p+u*a.z+s*a.y;vQ=a.yz;vA=uK*smoothstep(0.,.06,g)*(1.-smoothstep(.45,1.,g/life));gl_Position=uVP*vec4(vP,1.);}`;
let iSpk=null;
function iSparks(f,cc,scene){const g=gl,k=sstep(2252,2266,f);if(k<=0)return;
 if(!iSpk){const v=[],I=[];for(let i=0;i<130;i++){for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]])v.push(i,x,y,0);I.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);}
  iSpk={m:new Mesh(new Float32Array(v),[4],new Uint32Array(I)),p:new Prog('ispark',G_ID+`in vec2 vQ;in vec3 vP;in float vA;uniform sampler2D uDp;uniform vec3 uEye;uniform vec2 uPx;out vec4 o;void main(){if(length(vP-uEye)>texture(uDp,gl_FragCoord.xy*uPx).z)discard;float a=vA*max(0.,1.-vQ.x*vQ.x)*max(0.,1.-vQ.y*vQ.y);o=vec4(vec3(3.6,1.35,.3)*a,0.);}`,VS_ISPK)};}
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.disable(g.CULL_FACE);g.disable(g.DEPTH_TEST);g.drawBuffers([g.COLOR_ATTACHMENT0,g.NONE]);
 const vp=g.getParameter(g.VIEWPORT);iSpk.p.use({uVP:cc.vp,uEye:cc.pos,uT:f/30,uK:k,uDp:scene,uPx:[1/vp[2],1/vp[3]]});iSpk.m.draw();g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);g.disable(g.BLEND);}
const FS_ISKY=G_ID+G_CAM+G_RAIL_SKY+G_LIVE+`in vec2 uv;uniform float uFar;layout(location=0)out vec4 o;layout(location=1)out vec4 v;void main(){vec3 d=camRay(uv);float e=degrees(asin(d.y)),a=degrees(atan(d.x,-d.z));
 vec3 c=railSky(e);
 if(uFar>.002){float n=fbm2(vec2(a*1.9,e*2.6),4),w=smoothstep(.40,.72,fbm2(vec2(a*.16+e*.05,e*.34)+7.,4)),cr=15.+2.2*sin(a*.11+1.)+1.2*n2(vec2(a*.7,3.));vec3 k=mix(D(24,82,128),D(66,138,190),smoothstep(.25,.72,n)*.8);k=mix(k,D(186,214,236),w*.75);c=mix(c,k,uFar*smoothstep(cr+.5,cr-.5,e));}if(uLvK.z>0.){vec4 k=lvCloud(d);c=c*(1.-k.a)+k.rgb;}o=vec4(c,1.);v=vec4(velDir(d),4000.,1.);}`;
const VS_IGR=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aM;uniform mat4 uVP,uPVP;uniform float uSh,uShP,uLow;uniform vec3 uEye;out vec3 vP,vN;out vec2 vM;out float vD;out vec4 vC,vPC;${G_LOW}
void main(){vP=aP;vN=aN;vM=aM;vec3 p=aP+vec3(0.,-low(aP),uSh);vD=length(p-uEye);vC=uVP*vec4(p,1.);vPC=uPVP*vec4(aP+vec3(0.,-low(aP),uShP),1.);gl_Position=vC;}`;
const FS_IGR=G_IM+G_IV+`uniform float uNr;uniform vec3 uHole;/* a place with a floor of its own */uniform vec4 uCut;/* the cutting before the tunnel, 36d_line_end.js */in vec3 vP,vN;in vec2 vM;in float vD;in vec4 vC,vPC;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){if(uHole.z>0.&&distance(vP.xz,uHole.xy)<uHole.z)discard;if(uCut.z>0.&&vP.z>uCut.x&&vP.z<uCut.y&&vP.y>uCut.w){float q=max(0.,-vP.z-90.);if(abs(vP.x+2.7e-4*q*q)<uCut.z)discard;}float n=n2(vP.xz*.55)*.6+n2(vP.xz*1.7)*.4,l=max(dot(normalize(vN),uSunD),0.);if(uLvW.w>0.)l*=lvSun(vP.xz);
 vec3 c=mix(D(10,34,34),D(34,74,46),n*n*(.4+.9*l));float m=vM.x+vM.y;
 // the one flight goes down between the trees: the floor of the wood close by, ferns, moss, needles and stones under thin mist
 if(uNr>0.){float k=uNr*smoothstep(170.,70.,vD),a=n2(vP.xz*.23+3.),b=n2(vP.xz*3.7),e=n2(vP.xz*vec2(7.3,8.9)+b*2.),q=n2(vP.xz*17.);vec3 w=mix(D(12,34,26),D(30,74,38),smoothstep(.25,.8,a*.5+b*.5));w=mix(w,D(92,140,58),smoothstep(.52,.80,e*.6+b*.4)*.75);w=mix(w,D(64,52,40),smoothstep(.62,.80,n2(vP.xz*.9+11.))*.7);w=mix(w,D(126,132,120),smoothstep(.80,.90,n2(vP.xz*1.9+5.))*.7);w*=(.55+.7*q)*(.55+.9*l);c=mix(c,w,k);m*=mix(1.,.10,k);}
 oC=vec4(haze(c,vD,m),1.);oV=vec4(vel(vC,vPC),vD,1.);}`;
const VS_ITR=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aT;layout(location=2)in vec4 aU;layout(location=3)in vec3 aV;uniform mat4 uVP,uPVP;uniform float uSh,uShP,uLow;uniform vec3 uEye;out vec2 vQ;out float vD;flat out vec4 vI;flat out vec3 vF;flat out vec3 vW;out vec4 vC,vPC;${G_LOW}
void main(){vW=aT.xyz;vec3 b=aT.xyz+vec3(0.,-low(aT.xyz),uSh),c=b+vec3(0.,aT.w*.5,0.),v=normalize(uEye-c),r=normalize(cross(vec3(0.,1.,0.),v)),u=cross(v,r);float k=smoothstep(.20,.56,v.y);vec3 p=r*aQ.x*aT.w*.6075*aV.x+u*aQ.y*aT.w*1.08;vQ=aQ+.5;vD=length(uEye-c);vI=vec4(aU.x,k,aU.y,aU.z);vF=vec3(aU.w,aV.y,aT.w);vC=uVP*vec4(c+p,1.);vPC=uPVP*vec4(c+p+vec3(0.,0.,uShP-uSh),1.);gl_Position=vC;}`;
// light on the foliage: sun on dark and on yellow leaves, sky light on both
let TCOL=[...D(112,162,84,2.15),...D(188,208,78,1.75),...D(10,50,56,1.2),...D(30,84,52,1.2)];
const FS_ITR=G_IM+G_IV+`in vec2 vQ;in float vD;flat in vec4 vI;flat in vec3 vF;in vec4 vC,vPC;uniform sampler2D uAt;uniform vec3 uTc[4];uniform float uWm;flat in vec3 vW;uniform float uDr,uT;/* one flight: shadows of clouds and mist drift over the far slopes */uniform vec2 uNear;/* where trees grown in 3D take over from the pictures (38l_canopy.js) */layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec2 q=clamp(vQ,.01,.99),a=vec2((vI.x+q.x)/12.,(1.-q.y)*.5);vec3 s=texture(uAt,a,-.6).rgb;if(vI.y>.02)s=mix(s,texture(uAt,a+vec2(0.,.5),-.6).rgb,vI.y);float w=max(fwidth(s.b),.10),al=clamp((s.b-.46)/w+.5,0.,1.);if(uNear.y>0.)al*=smoothstep(uNear.x,uNear.y,vD);if(al<.06)discard;
 float sun=pow(s.r,2.5),sky=s.g*s.g*s.g,h=vQ.y;if(uLvW.w>0.){float q=lvSun(vW.xz);sun*=1.10*q;sky*=mix(.80,1.,q);}vec3 c=mix(uTc[0],uTc[1],vI.z)*sun*vI.w+mix(uTc[2],uTc[3],vI.z)*sky*(.22+.9*h);
 float g=h*vF.z,m=(vF.x*exp(-g*.20)+vF.y*exp(-g*.10))*.22*uWm*mix(1.,.2,smoothstep(250.,450.,vD));if(uDr>0.){float k=uDr*smoothstep(240.,460.,vD),t=uT*.045;c*=mix(1.,mix(.42,1.55,smoothstep(.36,.60,n2(vW.xz*.0062+vec2(t,-t*.6))*.7+n2(vW.xz*.021+vec2(-t,t))*.3)),k);float y=vW.y+g;m+=k*.34*smoothstep(.40,.80,n3(vec3(vW.x*.0060-t*1.3,y*.021,vW.z*.0060+t))*.72+n3(vec3(vW.x*.017+t*2.,y*.045,vW.z*.017))*.28);}oC=vec4(haze(c,vD,m),al);oV=vec4(vel(vC,vPC),vD,1.);}`;
const VS_IBR=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in float aZ;uniform mat4 uVP,uPVP;uniform float uSh,uShP;uniform vec3 uEye;out vec3 vP,vN,vW;out vec4 vA,vC,vPC;out float vD;
void main(){vec3 p=aP;p.z+=aZ;float q=max(0.,-p.z-90.);p.x-=2.7e-4*q*q;vW=p;vec3 w=p+vec3(0.,0.,uSh);vP=w;vN=aN;vA=aA;vD=length(w-uEye);vC=uVP*vec4(w,1.);vPC=uPVP*vec4(p+vec3(0.,0.,uShP),1.);gl_Position=vC;}`;
const FS_IBR=G_IM+G_IV+`in vec3 vP,vN,vW;in vec4 vA,vC,vPC;in float vD;uniform vec3 uEye;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){int m=int(vA.x+.5);vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;float al=1.;vec3 a=D(62,54,56);float sp=.10,ro=.45;
 if(m==1){float u=abs(vA.z-.5)*2.,fw=max(fwidth(vA.z)*2.,.02),e=smoothstep(.66-fw,.66+fw,u),t=vA.w*.72,z=abs(fract(t)*2.-1.),z2=abs(fract(t+.5)*2.-1.),l=min(abs(vA.z-.5-(z-.5)*.8),abs(vA.z-.5-(z2-.5)*.8)),lw=max(fwidth(t)*1.2,.02);float la=smoothstep(.085+lw,.085-lw*.5,l),far=smoothstep(.10,.45,fwidth(t));al=max(e,mix(la,.42,far));if(al<.05)discard;a=D(60,54,58);}
 else if(m==2){float r=h13(ivec3(floor(vW.z*1.739),3,int(sign(vP.x))));float g=n3(vW*vec3(2.,9.,30.));a=mix(D(112,96,86),D(158,144,128),r*.6+g*.5)*(vP.x>1.3?vec3(1.62,1.48,1.36):vP.x<-1.45?vec3(.62,.47,.44):vec3(.20,.155,.17));sp=.02;ro=.8;}
 else if(m==8){a=D(226,218,222);sp=.5;ro=.3;}
 else if(m==3){a=D(200,188,188);sp=.35;ro=.25;}
 else if(m==4){a=D(86,68,60);}
 else if(m==5){float g=n3(vW*vec3(3.,1.3,1.1))*.6+n3(vW*vec3(9.,2.,7.))*.4;a=mix(D(96,70,64),D(132,98,86),g);sp=.05;}
 else if(m==6){a=D(92,74,70);sp=.08;ro=.4;}
 else if(m==7){a=D(22,18,20);sp=.0;}
 if(m<2){float g=n3(vW*3.1);a*=.75+.5*g;if(vP.x>0.)a*=1.55;}
 // the deck shades what hangs below it; on the deck the train throws its shadow
 float sh=1.;if(vP.y<-.75){float xd=vW.x-(-2.7e-4*pow(max(0.,-vW.z-90.),2.))+(-.8-vP.y)*uSunD.x/uSunD.y;sh=smoothstep(1.9,2.5,abs(xd));if(m==5)sh=1.;}else sh=tsh(vP+n*.02,.0016);
 float nl=max(dot(n,uSunD),0.),up=n.y*.5+.5,ao=vA.y;vec3 sky=mix(D(136,128,126)*.42,D(206,200,206),up);if(vP.y<-.75)ao*=mix(.35,1.,smoothstep(-1.,-9.,vP.y));else ao*=mix(m==3?.22:.38,1.,smoothstep(1.2,2.6,abs(vP.x)+max(0.,-vP.z-19.)*.5));
 vec3 h=normalize(uSunD+v);float s=pow(max(dot(n,h),0.),mix(90.,8.,ro));vec3 c=a*(uSunC*nl*sh+sky*.62*ao)+uSunC*3.*sh*nl*s*sp*3.+sky*sp*ao*.35;
 float mm=.75*exp(-max(vP.y+50.,-12.)*.105)+max(0.,vD-120.)*.0012;oC=vec4(haze(c,vD,mm),al);oV=vec4(vel(vC,vPC),vD,1.);}`;
// ---- lettering on the tender: an invented line name, 5x7 letters
function iPlate(){const F={S:'01111100001000001110000010000111110',K:'10001100101010011000101001001010001',Y:'10001100010101000100001000010000100',L:'10000100001000010000100001000011111',I:'01110001000010000100001000010001110',N:'10001110011010110011100011000110001',E:'11111100001000011110100001000011111',4:'00010001100101010010111110001000010',7:'11111000010001000100010000100001000',2:'01110100010000100010001000100011111','.':'00000000000000000000000000110001100',' ':'0'.repeat(35)},t='SKY LINE  N 427',w=192,h=12,b=new Uint8Array(w*h);
 [...t].forEach((c,i)=>{const x0=6+i*12;for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(F[c][y*5+x]==='1'){b[(y+2)*w+x0+x*2]=255;b[(y+2)*w+x0+x*2+1]=255;}});const g=gl,tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.R8,w,h,0,g.RED,g.UNSIGNED_BYTE,b);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.generateMipmap(g.TEXTURE_2D);for(const[a,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,v);return tx;}
// ---- locomotive, tender and box car
const ITM='BOILER BAND SMOKEB DARKM BLACKIN BRASS STEELD WALK EDGE TANK STEELB WHEEL ROD RODR RODM ROOF CABSIDE PANE WOODD WOODL FIRE DIAL CABIN LAMPW TENDER TOPP GOLD CAR PLAC'.split(' ');
// display colour of the material in full light, roughness, reflectance, dust
const ITP={BOILER:[27,25,30,.24,.10,.10],BAND:[104,100,104,.30,.14,.1],SMOKEB:[31,30,35,.42,.04,.25],DARKM:[30,28,31,.5,.04,.4],BLACKIN:[10,9,10,.8,.01,0],BRASS:[176,132,62,.28,.5,0],STEELD:[84,78,78,.42,.16,.3],WALK:[84,79,80,.5,.07,.7],EDGE:[170,164,166,.3,.35,.1],TANK:[54,51,57,.32,.07,.4],STEELB:[150,146,148,.28,.45,.1],WHEEL:[36,31,32,.5,.06,.4],ROD:[150,142,142,.3,.4,.2],RODR:[128,96,84,.36,.25,.3],RODM:[128,96,84,.36,.25,.3],
 ROOF:[116,112,128,.38,.07,.4],CABSIDE:[82,68,64,.42,.05,.4],PANE:[70,92,96,.08,.08,0],WOODD:[64,42,32,.6,.03,0],WOODL:[176,126,76,.5,.04,0],FIRE:[255,120,40,.9,0,0],DIAL:[210,206,196,.4,.05,0],CABIN:[20,17,19,.7,.02,0],LAMPW:[255,226,170,.3,.05,0],TENDER:[112,90,88,.38,.05,.4],TOPP:[112,107,122,.40,.07,.45],GOLD:[176,124,78,.45,.10,.2],CAR:[158,126,146,.55,.03,.4],PLAC:[210,214,220,.5,.03,.1]};
// second body: copy of the front part of the tender up to the plane IZC, raised to the arch of the cab at its open end, with the rear edge, posts and side windows of the cab, black inside
const iDk=x=>{const a=[[0,4.565],[.30,4.545],[.55,4.49],[.74,4.415],[.80,4.38],[.95,4.345],[1.12,4.27],[1.21,4.205],[1.37,4.17]];x=abs(x);let i=0;while(i<a.length-2&&x>a[i+1][0])i++;return mix(a[i][1],a[i+1][1],clamp((x-a[i][0])/(a[i+1][0]-a[i][0])));}; // height of the arched roof of the tender
function iHood(d,ix,st){const V=[],I=[],mp=new Map(),vt=r=>{V.push(...r);return V.length/st-1;},dk=iDk,up=(x,y,z)=>y<4.0?0:(.28-.15*sstep(.7,1.3,abs(x)))*sstep(1.9,5.2,z)*sstep(4.0,4.12,y);
 const add=(i,k)=>{const q=i*8+k;let j=mp.get(q);if(j===undefined){const r=Array.from(d.subarray(i*st,i*st+st));if(k==1){r[2]=min(r[2],IZC);r[1]+=up(r[0],r[1],r[2]);r[6]+=64;}else{r[2]+=IL;r[6]+=128;if(k==3){r[0]*=.985;r[1]-=.04;r[6]=132;for(let e=7;e<st;e++)r[e]=0;}}j=vt(r);mp.set(q,j);}return j;};
 for(let t=0;t<ix.length;t+=3){const T=[ix[t],ix[t+1],ix[t+2]],z=T.map(i=>d[i*st+2]),y=T.map(i=>d[i*st+1]),m=d[T[0]*st+6],z0=min(...z),z1=max(...z),y0=min(...y);let k=0;if(z0>-.2&&z0<IZC-.02&&z1<14)k=1;else if(z1<-.3){if(m==29||(m==3&&z0>-.80&&y0>3.9)||(m==22&&z0>-1.12))k=2;else if(m==15&&z0>-3.05&&y0>3.92)k=3;}if(k)for(const i of T)I.push(add(i,k));}
 // nearest vertex of the tender gives the baked light of the added plates
 const near=(m,x,y,z)=>{let b=1e9,k=0;for(let i=0;i<d.length/st;i++){if(d[i*st+6]!==m)continue;const e=(d[i*st]-x)**2+(d[i*st+1]-y)**2+(d[i*st+2]-z)**2;if(e<b){b=e;k=i;}}return Array.from(d.subarray(k*st+7,k*st+st));},quad=(P,n,m,A)=>{const o=P.map(p=>vt([...p,...n,m+64,...(A||[0,0,0,0,0,0,0])]));I.push(o[0],o[1],o[2],o[0],o[2],o[3]);};
 for(const s of[-1,1]){const A=near(24,s*1.372,2.6,.4),x=s*1.372;quad([[x,1.2,IZC-.01],[x,1.2,IL+.05],[x,3.56,IL+.05],[x,3.56,IZC-.01]],[s,0,0],24,A);quad([[x,3.56,IZC-.01],[x,3.56,IL+.05],[x-s*.05,3.56,IL+.05],[x-s*.05,3.56,IZC-.01]],[0,1,0],25,near(25,0,4.56,5));quad([[s*1.33,3.0,4.7],[s*1.33,3.0,IZC-.03],[s*1.33,4.15,IZC-.03],[s*1.33,4.15,4.7]],[-s,0,0],4);quad([[s*1.33,3.0,4.7],[s*1.33,4.2,4.7],[0,4.82,4.7],[0,3.0,4.7]],[0,0,1],4);}
 quad([[-1.36,3.30,4.7],[1.36,3.30,4.7],[1.36,3.30,IL+.05],[-1.36,3.30,IL+.05]],[0,1,0],4);quad([[-1.36,1.2,IZC],[1.36,1.2,IZC],[1.36,3.3,IZC],[-1.36,3.3,IZC]],[0,0,1],4);
 // folded sheet over the coal, on the crest of the front half
 {const nx=26,nz=44,h=(x,z)=>{const w=(1-sstep(.55,.80,abs(x+.06)))*sstep(1.95,2.5,z)*(1-sstep(4.6,5.6,z));return dk(x)+up(x,4.4,z)+.012+w*(.01+.07*max(0,noise3(x*1.9+4,z*1.25,3.3)*.75+noise3(x*4.6,z*2.4+7,8.1)*.35-.22)+.012*abs(noise3(x*9,z*3.1,1.7)-.5));},o=V.length/st;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*.80-.02,z=1.95+3.7*j/nz,e=.02,n=V3n(h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e)),A=near2(x,z);V.push(x,h(x,z),z,...n,94,...A);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}
  function near2(x,z){return near2.c=near2.c||near(25,.3,4.54,6);}function V3n(a,b,c){const l=Math.hypot(a,b,c);return[a/l,b/l,c/l];}}
 return[V,I];}
// brightness of the train parts: right side of the tender, roof of the second body, boiler
const ITON=[.62,1.05,1.1];
const VS_ITN=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in vec4 aB;uniform mat4 uVP,uPVP;uniform vec4 uCr,uTr,uTq;uniform vec3 uEye;out vec3 vP,vN,vR;flat out int vM,vK;flat out float vE;out vec2 vY;out vec4 vB,vC,vPC;
vec3 rod(vec3 p,int m,vec2 c){if(m<12||m>14)return p;if(p.x<0.)c=vec2(-c.y,c.x);float w=m==14?clamp((p.z+13.6)/5.15,0.,1.):1.;return p+vec3(0.,c.x*.32*w,c.y*.32);}
// t = shift of tender and cars, length of the second body 0-1, bend and scale of the locomotive
vec3 put(vec3 p,int k,vec4 t){if(k>0)return vec3(p.xy,-.78+(p.z+.78)*t.y);if(p.z>-.2)return p+vec3(0.,0.,t.x);p=vec3(p.xy,p.z+.78)*t.w;float c=cos(t.z),s=sin(t.z);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s-.78);}
void main(){int m=int(aA.x+.5),k=m/64;m-=k*64;vM=m;vK=k;vE=aA.w;vN=aN;vY=aA.yz;vB=aB;vR=aP-vec3(0.,0.,k==2?7.64:0.);if(k>0&&uTr.y<.02){vP=aP;vC=vPC=vec4(0.,0.,1.,1.);gl_Position=vec4(0.,0.,2.,1.);return;}vP=rod(aP,m,uCr.xy);vec3 o=rod(aP,m,uCr.zw);
 // the working lamps hang under the cab roof on both sides
 if(k==0)if(m==23||(m==3&&abs(abs(aP.x)-.955)<.135&&abs(aP.y-3.985)<.135&&aP.z<-1.3&&aP.z>-1.63)){vP+=vec3(sign(aP.x)*.16,.06,.42);o=vP;}
 if(m==6&&abs(aP.z-.10)<.05&&aP.y>3.55&&aP.y<3.94)vP=o=vec3(0.,3.2,.10);
 vP=put(vP,k,uTr);o=put(o,k,uTq);vC=uVP*vec4(vP,1.);vPC=uPVP*vec4(o,1.);gl_Position=vC;}`;
const FS_ITN=G_IM+G_IV+`in vec3 vP,vN,vR;flat in int vM,vK;flat in float vE;in vec2 vY;in vec4 vB,vC,vPC;uniform float uJT;uniform vec3 uTon,uEye,uAl[32];uniform vec4 uPr[32];uniform float uT;uniform sampler2D uTx;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// what a mirror of roughness r sees: bright sky with cloud, pale mist band, dark green valley
vec3 env(vec3 d,float r){float b=.06+r*.6;vec3 s=mix(D(222,220,228)*.80,D(140,164,212)*.9,smoothstep(.05,.9,d.y));{float k=max(dot(d,uSunD),0.);s+=vec3(1.,.97,.96)*(.5*pow(k,mix(26.,5.,r))+.12*pow(k,3.));}s*=.85+.45*smoothstep(-.2,.6,d.x*.6-d.z*.5);vec3 g=mix(D(134,142,150),D(56,66,66),smoothstep(-.02,-.5,d.y));return mix(s,g,smoothstep(b,-b,d.y));}
vec3 gp,gm;float vis(vec3 d){return dot(d*d,mix(gm,gp,step(0.,d)));}
// rows of rivets on side sheets: offset from the nearest head in units of its radius (z,y), or a large value
vec2 riv(vec2 p,vec4 ys,float seam,float ph){const float s=.112,r=.0175;vec2 b=vec2(9.);for(int i=0;i<4;i++){vec2 d=vec2((fract(p.x/s)-.5)*s,p.y-ys[i]);if(dot(d,d)<dot(b,b))b=d;}if(seam>0.){float x=(fract(p.x/seam+ph)-.5)*seam;x=abs(x)-.042;vec2 d=vec2(x*sign(fract(p.x/seam+ph)-.5),(fract(p.y/s)-.5)*s);if(dot(d,d)<dot(b,b))b=d;}return b/r;}
float ggx(float nh,float a){float q=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*q*q+1e-6);}
void main(){int m=vM;vec3 n=normalize(vN),v=normalize(uEye-vP);if(!gl_FrontFacing)n=-n;float nv=dot(n,v);if(nv<.03){n=normalize(n+v*(.03-nv));nv=.03;}
 if(m==29){if(dot(vN,uEye-vP)<0.)discard;vec2 q=vec2(vR.z+1.84,vR.y-3.72);float w=length(max(abs(q)-vec2(.30,.21),0.))-.07;vec3 d=normalize(vP-uEye);float k=n3(d*7.+3.)*.6+n3(d*19.)*.4;vec3 c=mix(D(84,146,136),D(172,206,198),smoothstep(.32,.60,k+.08));if(vR.x<0.&&q.x<-.17)c=mix(D(120,96,54),D(186,166,112),smoothstep(-.42,-.12,q.x+.03*sin(q.y*30.)));
  oC=vec4(mix(D(9,6,12),c,smoothstep(.012,-.012,w)),1.);oV=vec4(vel(vC,vPC),length(uEye-vP),1.);return;}
 vec3 al=uAl[m],em=vec3(0.);vec4 pr=uPr[m];if(m==31){if(vE>2.5)al=D(226,222,216);else if(vE>1.5)al=D(60,44,34);else if(vE>.5)al=D(150,16,14);}float ro=pr.x,f0=pr.y;float rao=1.;
 if((m==24||m==16||m==27)&&abs(n.x)>.8){vec2 b=m==24?riv(vR.zy,vec4(3.605,3.41,1.275,4.10),1.62,.12):m==16?riv(vR.zy,vec4(1.27,3.90,2.62,2.62),3.27,.30):riv(vR.zy,vec4(1.17,3.80,3.80,3.80),0.,0.);float l=length(b),px=length(fwidth(vP));float f=smoothstep(.022,.006,px);if(l<1.)n=normalize(n+vec3(0.,b.y,b.x)*1.1*f);rao=1.-.45*f*smoothstep(1.7,1.,l)*step(1.,l);al*=1.+.25*f*step(l,1.);
  if(m==24&&vR.z>1.45&&vR.z<11.25&&vR.y>2.262&&vR.y<2.593){float u=(vR.z-1.45)/9.8;if(vR.x>0.)u=1.-u;float t=texture(uTx,vec2(u,(2.593-vR.y)/.331)).r,g=n3(vR*vec3(1.,5.,2.3))*.6+n3(vR*vec3(1.,30.,14.))*.4;al=mix(D(92,64,46),D(164,116,78),smoothstep(.35,.65,t)*.75)*(.6+.8*g);}}
 vec3 Tp=vec3(vB.x,vY.x,vB.z),Tm=vec3(vB.y,vY.y,vB.w);if(uJT>0.){Tp=clamp(Tp,0.,1.);Tm=clamp(Tm,0.,1.);}/* 36c_train_flight.js */Tp*=Tp*.5;Tm*=Tm*.5;{vec3 q=n*n,c=.75*n-.25*q*n,w=(1.+q)*.25;gp=clamp(Tp/max(w*(.5+c),.014),0.,1.);gm=clamp(Tm/max(w*(.5-c),.014),0.,1.);}
 // soot and dust: streaks down the sides, pale dust where rain leaves it
 float g1=n3(vR*vec3(2.1,.9,1.7)),g2=n3(vR*vec3(9.,2.2,7.)),g3=n3(vR*31.);if(m==22||m==4)al*=.6;float ds=pr.z*(.55*g1+.30*g2+.15*g3)*(.55+.45*max(n.y,0.));bool top=(m==25||m==30||m==15)&&n.y>.4;al=mix(al*(top?.94+.1*g2:.72+.5*g2)*vec3(1.,.96,.93),D(136,128,124),ds*.30);if(m==24||m==26||m==27||m==16||m==25||m==30||m<3){float w=n3(vR*vec3(1.3,2.4,1.1)+7.)*.55+g2*.28+g3*.17;float rf=top?.12:1.;al=mix(al,D(92.,62.,48.),.36*rf*smoothstep(.50,.70,w)*(m<3?.35:1.));al*=1.-.45*rf*smoothstep(.50,.36,w);}ro=clamp(ro+(g2-.5)*(top?.08:.30)+ds*.12,.08,.95);
 float nk=min(.25,.4*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));float a=sqrt(ro*ro*ro*ro+nk);
 vec3 up=D(200,206,226)*.82,sd=D(160,148,142)*.62,dn=D(92,86,82)*.6;vec3 col=al*(up*(Tp.y)+sd*(Tp.x*1.1+Tm.x*.8+Tp.z*.8+Tm.z)+dn*Tm.y);
 float sh=m==17?1.:tsh(vR+n*.012,.0011),nl=max(dot(n,uSunD),0.);col+=al*uSunC*nl*sh;
 vec3 h=normalize(uSunD+v),R=reflect(-v,n);float nh=max(dot(n,h),0.),fr=pow(1.-nv,5.);vec3 F0=f0>.2?mix(vec3(f0),al*1.6,.6):vec3(f0);
 vec3 sp=uSunC*9.*nl*sh*(F0+(1.-F0)*pow(max(1.-max(dot(v,h),0.),0.),5.)*(1.-ro))*ggx(nh,a)*.25/max(.12,mix(nv,1.,.4)*mix(nl,1.,.4));sp=min(sp,vec3(9.));
 sp+=env(R,ro)*(F0+(max(vec3(1.-ro),F0)-F0)*fr*.8)*vis(R);col+=sp;col*=rao;if((m==24||m==26)&&vR.x>0.&&vN.y<.7)col*=uTon.x;else if(m<3)col*=uTon.z;else if(vK==1&&(m==25||m==30))col*=uTon.y;if(vN.x<-.5&&vR.x<0.&&(m==24||m==27))col*=vec3(.92,.84,.76);
 if(m==23)em=D(247,238,216);if(m==20)em=vec3(2.6,.62,.10);if(m==31&&vE>.5&&vE<2.5){em=vE<1.5?vec3(2.3,.10,.05)*(.55+.45*nv):vec3(.92,.47,.16)*(.35+.85*smoothstep(.25,.75,n3(vR*vec3(6.,3.,6.)+3.)))*(.6+.4*nv)*(.80+.20*sin(vR.x*95.));col*=.5;}if(m==17){col=mix(col,env(R,.05)*(.10+.6*fr),.7);}
 float d=length(uEye-vP);oC=vec4(haze(col+em,d,0.),m==17?.34:1.);oV=vec4(vel(vC,vPC),d,1.);}`;
const FS_I0=`out vec4 o;void main(){o=vec4(1.);}`;
const FS_ICP=`in vec2 uv;uniform sampler2D uC,uV;layout(location=0)out vec4 o;layout(location=1)out vec4 v;void main(){o=vec4(texture(uC,uv).rgb,1.);v=texture(uV,uv);}`;
const FS_IAT=`in vec2 uv;uniform sampler2D uC;out vec4 o;void main(){float x=uv.x,y=uv.y*2.,r=floor(y),f=fract(y);vec3 s;for(int i=0;i<3;i++)s[i]=texture(uC,vec2(x,(float(i)*2.+r+f)/6.)).r;o=vec4(s,1.);}`;
SCENES.I={init(q){const g=gl,P=(n,f,v)=>new Prog(n,f,v);this.sky=P('isky',FS_ISKY);this.gr=P('igr',FS_IGR,VS_IGR);this.tr=P('itr',FS_ITR,VS_ITR);this.br=P('ibr',FS_IBR,VS_IBR);this.tn=P('itn',FS_ITN,VS_ITN);this.td=P('itd',FS_I0,VS_ITN);this.cp=P('icp',FS_ICP);
  const H=this.H=iGrid();
  // ground mesh, a little below the crowns
  {const s=5,nx=261,nz=266,v=[],ix=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=-700+i*s,z=-1300+j*s,y=H(x,z),e=4,n=V.norm([H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)]),m=iMist(x,z,y);v.push(x,y-mix(10,6.5,iSurv(x,z)),z,...n,m[0]*.12,m[1]*.12);}
   for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}this.ground=new Mesh(new Float32Array(v),[3,3,2],ix);}
  // trees: jittered grid that gets coarser with distance; only those that some camera position can see
  {const eyes=[2210,2236,2260,2288,2312,2336,2348,2360,2380,2404].map(f=>{const c=spline(TRACKS.cam.I,f);return[c[0],c[1],c[2]-iShift(f)];});
   const see=(x,y,z)=>{for(const e of eyes){const dx=x-e[0],dy=y-e[1],dz=z-e[2],l=Math.hypot(dx,dz);if(dz>-10||abs(dx)>-dz*1.6)continue;let ok=true;for(let k=1;k<44;k++){const t=1-k*k/1936*.97,X=e[0]+dx*t,Z=e[2]+dz*t;if(l*(1-t)<7)continue;if(e[1]+dy*t<H(X,Z)-5){ok=false;break;}}if(ok)return true;}return false;};this.see=see;
   // cedars stand in groves, bamboo in bright patches, low mixed foliage fills the rest: [x, foot, z, height, atlas cell, yellowness, sunlight, mist, width, valley mist]
   // tall(x,z): 0-1, where the one flight passes close by the trees have their full size and stand without gaps (38l_canopy.js)
   this.plant=(see,tall)=>{const R=rng(4242),L=[];for(const[s,r0,r1,nr]of[[4.5,0,120],[4.8,120,330],[5.4,330,620],[8.6,620,1000],[12,1000,1400],[3.3,0,330,1]])for(let z=20;z>-1290;z-=s)for(let x=-695;x<600;x+=s){if(nr&&(x<-75||x>95||z<-215||z>-40))continue;const X=x+(R()-.5)*s*.95,Z=z+(R()-.5)*s*.95,q=R(),w=R(),u=R(),e=R(),d=Math.hypot(X,Z+50);if(d<r0||d>=r1)continue;if(abs(X-iCurve(Z))<5&&Z>-272)continue;const sv=iSurv(X,Z);if(nr?sv<.5:sv>=.5)continue;const T=H(X,Z);if(!see(X,T+3,Z))continue;
     const cf=noise3(X/44+20,2.2,Z/44)*.60+noise3(X/14,8.1,Z/14)*.40,bf=noise3(X/50,14.4,Z/50)*.6+noise3(X/18,18.8,Z/18)*.4,big=noise3(X/33,31.1,Z/33),vk=tall?tall(X,Z):0,far=sstep(200,700,d)*(1-vk),zs=mix(mix(1,.46,sstep(90,380,d)),1,vk),lf=sstep(10,-40,X),mm=iMist(X,Z,T),wet=sstep(.5,1.5,mm[0]+mm[1]*.45)*(1-far),ck=iClump(X,Z),em=d<560&&hash1(floor(X*7.3)*131+floor(Z*9.1))<.012+.95*ck*(1-sv),yl=max(iNear(IGY,X,Z),.8*exp(-(((X+48)/26)**2)-((Z+204)/28)**2)),kind=em||cf+(q-.5)*.56-.34*sstep(100,330,d)*(1-vk)+.16*vk-.05*wet-.05*lf-.5*yl-.10*sv-.18*sv*sstep(-150,-130,Z)>.51?0:bf+(u-.5)*.46+.5*yl-.13*sv>.53?1:2;
     const wf=iWet(X,Z)*(1-vk);if(!em&&hash1(floor(X*5.7)*67+floor(Z*8.3))<max(wet*.55,kind==0?.96*sstep(.20,.40,wf):.90*sstep(.28,.50,wf)*(1-.6*yl)))continue;const m=mm,sl=(H(X-5,Z)-H(X+5,Z))*.036+(H(X,Z-5)-H(X,Z+5))*-.034,cl=sstep(.36,.60,noise3(X/110+9,6.1,Z/110)),sun=(.16+1.20*cl)*(1+.35*yl)*(.40+1.05*w*w)*clamp(.95+sl*1.1,.35,1.5);
     L.push(kind==0?[X,T-(em?mix(9,6.5,sv):mix(13,7,sv))*zs,Z,(em?mix(16,23,u)*mix(1,.74,sv):mix(12,20.5,u**1.4*.75+.25*w)*(.72+.56*big)*mix(1,.62,sv))*zs,floor(q*6.999),.10+.40*w*w,sun,m[0],mix(.88,1.16,e),m[1],0,Math.hypot(X,Z+50)]:kind==1?[X,T-mix(12.5,6.5,sv)*zs,Z,mix(9.5,14.5,w)*zs*mix(1.1,.62,sv),7+floor(q*2.999),.50+.38*u,min(1.35,(sun*.80+.38*w)*1.14),m[0],mix(1.1,mix(1.55,1.25,sv),e),m[1],0,Math.hypot(X,Z+50)]
      :[X,T-mix(12.5,6.5,sv)*zs,Z,mix(10,14.5,w)*zs*mix(1.1,.60,sv),e*sv>.35?7+floor(q*2.999):10+floor(q*1.999),.20+.62*u*u,sun*(.80+.34*u),m[0],mix(1.35,1.9,e)*mix(1,.78,sv),m[1],0,Math.hypot(X,Z+50)]);}
   // the measured groups: three to five tall trees each
   IGD.forEach((p,i)=>{const n=2+Math.round(p[2]*.45);for(let k=0;k<n;k++){const h=e=>hash1(i*37+k*7.3+e*3.1),a=(k+h(1)*.6)*TAU/n+i,r=p[2]*mix(.30,.72,h(2)),X=p[0]+cos(a)*r,Z=p[1]+sin(a)*r;if(abs(X-iCurve(Z))<4.5)continue;const T=H(X,Z),m=iMist(X,Z,T);L.push([X,T-6,Z,mix(12.5,17.5,h(3))*(p[3]||1),floor(h(4)*6.999),.10+.2*h(5),mix(.45,.95,h(6)),m[0],mix(.92,1.2,h(7)),m[1],0,Math.hypot(X,Z+50)]);}});return L;};
   const L=this.plant(see);L.sort((a,b)=>a[11]-b[11]);const o=new Float32Array(L.length*11);L.forEach((l,i)=>{for(let k=0;k<11;k++)o[i*11+k]=l[k];});this.nt=L.length;this.trees=new Mesh(new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),[2],[0,1,2,1,3,2],o,[4,4,3]);}
  {const src=assetTex('I_trees.webp',{mips:false}),w=1728,h=512,rt=new RT(w,h,1,{mips:true,fmt:g.RGBA8});rt.bind();g.disable(g.DEPTH_TEST);g.disable(g.BLEND);fsq(P('iat',FS_IAT),{uC:src});g.bindTexture(g.TEXTURE_2D,rt.tex[0]);g.generateMipmap(g.TEXTURE_2D);this.atlas=rt.tex[0];}
  this.steam=new ISteam();
  this.fog=new IFog(H,f=>this.cam(f));
  this.bay=iBay();
  // train mesh: second half mirrored (the side transfers swap)
  {const m=hsMesh('train.bin'),ns=m.head.sym,XV=8;let nv=0;for(let i=0;i<ns;i++)nv=max(nv,m.idx[i]+1);const dk=iDk,N=m.n+nv,st=14,d=new Float32Array((N+XV)*st),ix=new Uint32Array(m.idx.length+ns+12),a=m.att,put=(o,i,s)=>{d[o]=m.pos[i*3]*s;d[o+1]=m.pos[i*3+1];d[o+2]=m.pos[i*3+2];d[o+3]=m.nrm[i*3]*s;d[o+4]=m.nrm[i*3+1];d[o+5]=m.nrm[i*3+2];d[o+6]=a[6][i];d[o+7]=a[2][i]/252;d[o+8]=a[3][i]/252;const k=s>0?0:1;d[o+10]=a[k][i]/252;d[o+11]=a[1-k][i]/252;d[o+12]=a[4][i]/252;d[o+13]=a[5][i]/252;};
   for(let i=0;i<m.n;i++)put(i*st,i,1);for(let i=0;i<nv;i++)put((m.n+i)*st,i,-1);for(let i=0;i<N;i++){const o=i*st,z=d[o+2];if(z<2||z>12.6||abs(d[o])>.77)continue;const y=iDk(d[o]);if(d[o+6]===25&&d[o+1]>y+.012)d[o+1]=y-.08;else if(d[o+6]===3&&d[o+1]>y-.02)d[o+1]=y-.25;}for(let i=0;i<N;i++){const o=i*st,x=abs(d[o]),z=d[o+2];if(d[o+6]===4&&z>1.9&&z<12.6&&x>.76&&x<.98&&d[o+1]>4.1){d[o+6]=25;d[o+1]=iDk(x)-.012;d[o+3]=0;d[o+4]=1;d[o+5]=0;}}
   // one even light on the arch: mean of the baked light, normals of the smooth curve
   {const on=i=>{const o=i*st,z=d[o+2];return d[o+6]===25&&z>1.99&&z<12.6&&abs(d[o])<.98&&d[o+1]>iDk(d[o])-.03;},s=new Float64Array(8);for(let i=0;i<m.n;i++)if(on(i)){for(let e=7;e<14;e++)s[e-7]+=d[i*st+e];s[7]++;}for(let i=0;i<N;i++)if(on(i)){const o=i*st,x=d[o],q=(iDk(x+.14)-iDk(x-.14))/.28,l=Math.hypot(q,1);d[o+3]=-q/l;d[o+4]=1/l;d[o+5]=0;for(let e=7;e<14;e++)d[o+e]=s[e-7]/s[7];}}
   ix.set(m.idx);for(let i=0;i<ns;i+=3){const o=m.idx.length+i;ix[o]=m.idx[i]+m.n;ix[o+1]=m.idx[i+2]+m.n;ix[o+2]=m.idx[i+1]+m.n;}
   [-1,1].forEach((s,k)=>{const o=N+k*4;[[-4.3,2.2],[-1.12,2.2],[-4.3,4.03],[-1.12,4.03]].forEach(([z,y],i)=>d.set([s*1.23,y,z,-s,0,0,29,0,0,0,0,0,0,0],(o+i)*st));ix.set([o,o+1,o+2,o+1,o+3,o+2],m.idx.length+ns+k*6);});
   this.plate=iPlate();
   {const[v,i]=iHood(d,ix,st),n0=d.length/st,D2=new Float32Array(d.length+v.length),I2=new Uint32Array(ix.length+i.length);D2.set(d);D2.set(v,d.length);I2.set(ix);I2.set(i.map(k=>k+n0),ix.length);this.train=new Mesh(D2,[3,3,4,4],I2);}this.al=[];this.pr=[];for(const k of ITM){const p=ITP[k];this.al.push(...D(p[0],p[1],p[2]));this.pr.push(p[3],p[4],p[5],0);}this.al.push(0,0,0,...D(58,55,62),0,0,0);this.pr.push(.9,0,0,0,.42,.05,.35,0,.9,0,0,0);
   // one static sun shadow map of the train (it does not turn against the sun)
   const zz=ISUN,xx=V.norm(V.sub([0,0,-1],V.mul(zz,-zz[2]))),yy=V.cross(zz,xx),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<N;i++){const p=[d[i*st],d[i*st+1],d[i*st+2]];[xx,yy,zz].forEach((a,k)=>{const q=V.dot(a,p);lo[k]=min(lo[k],q);hi[k]=max(hi[k],q);});}
   const c=lo.map((a,k)=>(a+hi[k])/2),w=lo.map((a,k)=>(hi[k]-a)/2+.1),ctr=V.add(V.add(V.mul(xx,c[0]),V.mul(yy,c[1])),V.mul(zz,c[2]+w[2]+1)),view=M.invRigid(M.basis(xx,yy,zz,ctr));this.sm=M.mul(M.ortho(w[0],w[1],.5,w[2]*2+9),view);
   const W2=4096,H2=1024,tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,W2,H2);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
   const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tx,0);g.drawBuffers([g.NONE]);g.viewport(0,0,W2,H2);g.depthMask(true);g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.clear(g.DEPTH_BUFFER_BIT);this.td.use({uVP:this.sm,uPVP:this.sm,uCr:[0,1,0,1],uTr:[0,0,0,1],uTq:[0,0,0,1]});this.train.draw();this.shTex=tx;}
  this.pano=tex2D(4,4,g.RGBA16F,{mips:true});g.bindTexture(g.TEXTURE_2D,this.pano);g.texSubImage2D(g.TEXTURE_2D,0,0,0,4,4,g.RGBA,g.FLOAT,new Float32Array(64).fill(.5));g.generateMipmap(g.TEXTURE_2D);
 },
 cam(f){const c=spline(TRACKS.cam.I,f);return mkCam(M.mul(M.ry(rad(c[3])),M.mul(M.rx(rad(c[4])),M.rz(rad(c[5])))),[c[0],c[1],c[2]],IF,.15,4200);},
 frame(f,t){const g=gl,P=POST,fp=f-.5,cc=this.cam(f),pc=this.cam(fp),sh=iShift(f),shp=iShift(fp),cr=q=>{const a=IV*q/30/.86;return[sin(a),cos(a)];};
  const q=cc.vp,vp=(()=>{const z=-1e5,x=iCurve(-260),w=q[11]*z+q[15];return[clamp((q[8]*z+q[12]+q[0]*x)/w*.5+.5,.1,.9),clamp((q[9]*z+q[13])/w*.5+.5,.2,.95)];})();
  const base={uLow:iLow,uVP:cc.vp,uPVP:pc.vp,uSh:sh,uShP:shp,uEye:cc.pos,uHz:D(52,136,198),uMs:D(224,232,245),uMv:D(116,172,186),uSunD:ISUN,uSunC:[.86,.80,.70],...LIVESKY.shade('A',LIVESKY.n(),.72),uTS:this.shTex,uTM:this.sm,uT:t,uNr:iNr(f)};
  P.fg.bind([0,0,0,0]);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);fsq(this.sky,{...camU(cc,pc,t),...LIVESKY.uni('A',cc,LIVESKY.n()),uFar:0});
  g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.enable(g.SAMPLE_ALPHA_TO_COVERAGE);this.tn.use({...base,uTx:this.plate,uAl:this.al,uPr:this.pr,uCr:[...cr(f),...cr(fp)],uTr:iTr,uTq:iTr,uTon:ITON});this.train.draw();if(JOURNEY)TRAINEND.draw();
  this.br.use(base);this.bay.draw();if(JOURNEY)LINEEND.draw(base);
  this.tr.use({...base,uWm:IMT.wm,uAt:this.atlas,uTc:TCOL});(JOURNEY?CANOPY.wood().mesh:this.trees).draw();g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);this.gr.use({...base,uCut:JOURNEY?LINEEND.cut():[0,0,0,0]});this.ground.draw();
  if(JOURNEY&&typeof CROSS!=='undefined')CROSS.after(f,cc,pc,base);
  P.fg.resolve();P.env.bind([0,0,0,0]);g.disable(g.DEPTH_TEST);fsq(this.cp,{uC:P.fg.tex[0],uV:P.fg.tex[1]});
  const st=this.steam;st.draw(f,cc,pc,this.fog,sh,shp,P.fg.tex[1]);st.mask(P.fg.tex[1]);P.env.bind();st.over(P.fg.tex[1]);if(JOURNEY)iSparks(f,cc,P.fg.tex[1]);
  // rider
  const L={uPano:this.pano,uPanoR:[PI,-PI/2,PI/2],uSun:ISUN,uSunC:[3.3,3.0,2.6],uSky:D(150,196,226),uHor:D(170,200,206),uGnd:D(80,116,108),uL2:V.norm([-.5,.4,.7]),uL2C:[.35,.42,.5],uEnvI:.35};const it=riderItem(f,cc,pc,t,{});
  if(JOURNEY){const d=V.sub([0,3.1,-2.6],M.pt(it.m,[0,.3,0])),k=exp(-max(V.len(d)-2.5,0)/5)*(.93+.07*sin(t*7.3)*sin(t*3.1));L.uL2=V.norm(V.mix(L.uL2,V.norm(d),k));L.uL2C=V.mix(L.uL2C,[2.3,.95,.32],k);}   // the fire in the cab lights her
  L.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,L);P.fg.bind([0,0,0,0]);g.enable(g.DEPTH_TEST);drawObjects([it],cc,pc,L,t);
  return{rt:composite(P.env,P.fg,{dot:1,k:1,seed:floor(f),n:32,fuzz:2.6,over:rt=>st.veil(rt,f,0,vp),post:rt=>st.veil(rt,f,1,vp)}),grade:{bloom:.05,th:1.1,vig:.20,con:.12,sat:1.08,...IGRADE}};}};
