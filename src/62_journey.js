// ---------- the journey: the whole film as one flight without a cut ----------
// The worlds of the scenes stay what they are. Between two of them she flies through something that fills the whole picture for a moment (a link: cloud, rock, leaves, ...): before that moment
// the world she comes from is drawn, after it the world she goes to. She herself never stops: around the change her pose, place and light glide from the one scene to the other (JX.other).
// Links are painted in the colours of the finished picture; gradeInv translates them into the light of the scene they are drawn in, so both sides of the change look the same.
let JX=null,CAMX=null,CAMO=null,JCAR=null,JOURNEY=0,SWING=null;   // JOURNEY: 1 while a scene draws its picture for the journey (JX is not set everywhere)
   // JCAR: how far the race car is still behind its place: it roars past her as she leaves the tunnel
const carIn=f=>{const s=clamp((f-787)/50,0,1),q=(1-s)*(1-s);return[1.7*q*(1.5-.5*s),11.5*q];};
// JX: what the scene being drawn has to know of the journey, CAMX: extra turn of its cameras, CAMO: their place, bent with it
// Every leg is a stretch of a world: k the world (scene), a, b its first and last picture there. A world may come more than once, each time as another stretch.
const STRETCH={T:{k:'T',a:7500,b:7860},T1:{k:'T',a:7500,b:8002},T2:{k:'T',a:7500,b:CLIMBUP.B},A0:{k:'A',a:0,b:102},A:{k:'A',a:0,b:102},B:{k:'B',a:102,b:208},C:{k:'C',a:208,b:409},C1:{k:'C',a:208,b:338},C2:{k:'C',a:304,b:409},D:{k:'D',a:COASTP.a,a1:COASTP.A0/* where it began before the longer reach: the clock of what she touches keeps to it */,b:COASTP.b},S:{k:'S',a:5070,b:5489},E:{k:'E',a:SCENES.E&&SCENES.E.first||4060,b:CITY.B},E2:{k:'E',a:4812,b:HOLE.CUT},F:{k:'F',a:784,b:1079},F1:{k:'F',a:784,b:1062},G:{k:'G',a:1079,b:1371},H:{k:'H',a:2000,b:2208},I:{k:'I',a:2208,b:2407},V:{k:'V',a:CANOPY.A,b:CANOPY.B},J:{k:'J',a:2407,b:2508},K:{k:'K',a:2518,b:2821},W:{k:'K',a:COUNTRY.A,b:COUNTRY.B},L:{k:'L',a:2821,b:3071},D0:{k:'D',a:409,b:COASTP.d0},M:{k:'M',a:3071,b:3227},N:{k:'N',a:3227,b:3373},Z:{k:'Z',a:NIGHTFALL.A-CUP.b+HOLE.CUT,b:NIGHTFALL.B}};
// the story: from the farm at dawn past the train, through the wood, over meadows and hills to the cliffs and out to sea; in the evening the storm comes, she climbs through it into the sunset over the clouds, and with the night she dives into the great city, to the race
const FIRST='T A B C D S E F G H I J K L M N'.split(' '),   // the order before
 STORY=(PRE?'T2 A0':'T1 I V L K C D0 D J M A N H G S E F1 E2 Z').split(' ');   // PRE: 38p_climb_up.js
const STORYW=STORY.includes('W');
// the wood ends a little earlier than in the clip: before the eye swings round to her side
const ENDS={L:3039};
const LEGS=STORY.map(id=>({id,...STRETCH[id],...(ENDS[id]?{b:ENDS[id]}:{})}));
const legI=(k,f)=>{const i=f==null?-1:LEGS.findIndex(l=>l.k===k&&f>=l.a&&f<=l.b);return i<0?LEGS.findIndex(l=>l.k===k):i;};   // which leg shows world k (at picture f)
const LINKS=LEGS.slice(1).map((l,i)=>({...LINKDEF[LEGS[i].id+'>'+l.id]}));
// the way out of the last picture: like the first half of a link that never comes (camA, gas; x: pictures to the end)
const ENDING=LINKDEF[LEGS.at(-1).id+'>']||null;
// nothing comes out of nowhere: a link is there from the moment one can see the world it stands in (inn 999: as long as she is in that world)
LINKS.forEach((l,j)=>{l.j=j;l.inn=min(l.inn,LEGS[j].b-LEGS[j].a+l.hold/2+(j?LINKS[j-1].hold:4));});
const JT=(()=>{let T=null;return()=>{if(T)return T;let n=0;T={leg:[],cut:[],n:0};LEGS.forEach((l,i)=>{const p={from:n,to:n+l.b-l.a};T.leg.push(p);n=p.to;if(i<LEGS.length-1){const h=LINKS[i].hold;T.cut.push(n+h/2);n+=h;}});T.n=n+JEND;return T;};})();
let FILMEND=0;const journeyLength=()=>FILMEND||JT().n;   // FILMEND: the picture after the last one, where the film goes on behind the last world (69k_end_letters.js)
// The film as it is shown: p counts its pictures from 0. Between picture LAP.X and the next lie the 300 pictures 7000-7299 (34z_race_lap.js); all others keep the number they have in the flight
// FILMSKIP: pictures that are left out so that the film is shorter, [first, first one shown again], counted as if nothing were left out (0 .. 6776). Only allowed where the world and she stand in both as in two neighbouring pictures: no cut may be seen.
const FILMSKIP=[],filmFull=p=>{for(const[a,b]of FILMSKIP.slice().sort((u,v)=>u[0]-v[0]))if(p>=a)p+=b-a;return p;};
const filmLength=()=>journeyLength()+LAP.K-1-FILMSKIP.reduce((s,[a,b])=>s+b-a,0),filmOrder=m=>{const p=filmFull(m);return p<=LAP.X?p:p<LAP.X+LAP.K?6999+p-LAP.X:p-LAP.K+1;};
// where picture f of world k lay in the first order of the worlds: the clock of what she touches on the way is counted in it
const firstN=(()=>{let T=null;return(k,f)=>{if(!T){T={};let n=0;FIRST.forEach((id,i)=>{const l=STRETCH[id];T[id]=n-(l.a1??l.a);n+=l.b-(l.a1??l.a)+(i<FIRST.length-1?LINKDEF[id+'>'+FIRST[i+1]].hold:0);});}return T[k]+f;};})();
// the end: the last JEND pictures' way takes twice as long, slower and slower, and fades out
const JEND=PRE?0:36,/* the last picture lives on: time runs, only the eye and her way come to rest (calmEnd) */calmEnd=f=>{const b=LEGS.at(-1).b-(LEGS.at(-1).k==='Z'?ENDRUN.EARLY:0)/* the goodbye is shorter: 69c_short_ending.js */,s=clamp((f-b+JEND)/(2*JEND),0,1);return f<b-JEND?f:b-JEND+JEND*(2*s-s*s);};
// which side of which link picture n lies on
function journeyAt(n){const T=JT();let i=0;while(i<T.cut.length&&n>=T.cut[i])i++;const f=(j,m=n)=>{const v=LEGS[j].a+m-T.leg[j].from;return clamp(v,LEGS[j].a,LEGS[j].b+(j===LEGS.length-1?JEND:0)-.01);};let k=null;for(const j of[i-1,i])if(j>=0&&j<LINKS.length){const x=n-T.cut[j],L=LINKS[j],e=max(L.pose,min(j===i?L.inn:L.out,L.pose+14));if(abs(x)<=e&&(!k||abs(x)<abs(k.x)))k={j,x,L};}
 // everything in sight of leg q: the link she comes from and the one she flies to, the far one first
 const seen=q=>[q-1,q].filter(j=>j>=0&&j<LINKS.length).map(j=>({j,x:n-T.cut[j],L:LINKS[j]})).filter(({x,L})=>x>=-L.inn&&x<=L.out).sort((a,b)=>a.L.type==='rain'&&b.L.type==='rain'?b.j-a.j:abs(b.x)-abs(a.x))/* two fronts of rain in sight at once: the one she comes from stays on top to its end, the order never turns round */;return{i,f,link:k,seen};}
const quat=m=>{const t=m[0]+m[5]+m[10];let q;if(t>0){const s=sqrt(t+1)*2;q=[(m[6]-m[9])/s,(m[8]-m[2])/s,(m[1]-m[4])/s,s/4];}else if(m[0]>m[5]&&m[0]>m[10]){const s=sqrt(1+m[0]-m[5]-m[10])*2;q=[s/4,(m[1]+m[4])/s,(m[8]+m[2])/s,(m[6]-m[9])/s];}else if(m[5]>m[10]){const s=sqrt(1+m[5]-m[0]-m[10])*2;q=[(m[1]+m[4])/s,s/4,(m[6]+m[9])/s,(m[8]-m[2])/s];}else{const s=sqrt(1+m[10]-m[0]-m[5])*2;q=[(m[8]+m[2])/s,(m[6]+m[9])/s,s/4,(m[1]-m[4])/s];}return q;};
const unquat=([x,y,z,w],p)=>[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w),0,2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w),0,2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y),0,...p,1];
const slerp=(a,b,t)=>{let d=a.reduce((s,v,i)=>s+v*b[i],0);if(d<0){b=b.map(v=>-v);d=-d;}if(d>.9995){const q=a.map((v,i)=>mix(v,b[i],t)),l=Math.hypot(...q);return q.map(v=>v/l);}const o=Math.acos(d),s=sin(o);return a.map((v,i)=>(sin((1-t)*o)*v+sin(t*o)*b[i])/s);};
// the camera between two pictures of a flight (62: journeyFlight), i need not be whole
const camBetween=(w,i)=>{const k=clamp(floor(i),0,w.length-2),t=i-k,a=w[k],b=w[k+1];return t<1e-6?a.slice():t>1-1e-6?b.slice():unquat(slerp(quat(a),quat(b),t),[12,13,14].map(c=>mix(a[c],b[c],t)));};
// between two values, lists or sets of values; what only one side has is taken from it
function between(a,b,t){if(a==null)return b;if(b==null)return a;if(typeof a==='number'&&typeof b==='number')return mix(a,b,t);if(Array.isArray(a)&&Array.isArray(b))return a.map((v,i)=>between(v,b[i],t));if(typeof a==='object'&&typeof b==='object'){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=between(a[k],b[k],t);return o;}return t<.5?a:b;}
function posesBetween(A,B,t){const rest=(P,s)=>{const q=RIG.pose({...P,handL:null,handR:null})[BONE['ha'+s]],h=RIGDATA['ha'+s];return{p:M.pt(q,RIGDATA['wr'+s]),a:M.dir(q,[h[0],h[1],h[2]]),b:M.dir(q,[h[4],h[5],h[6]]),w:0};},hand=(a,b,A,B,s)=>a||b?between(a||{...b,...rest(A,s)},b||{...a,...rest(B,s)},t):null,   // a hand of one world only comes from the stick, or goes back to it
  full=P=>{const p={...RIG.DEF,...P};if(p.hpitch==null)p.hpitch=p.lean*.62;p.poleL=p.poleL||[-.75,-.10,.55];p.poleR=p.poleR||[.75,-.10,.55];return p;},a=full(A),b=full(B),o=between(a,b,t);for(const s of['handL','handR']){const h=hand(a[s],b[s],a,b,s.slice(-1));o[s]=h&&(h.w??1)>.002?h:null;}return o;}
// place before the camera: along a straight line on the screen, the size changing evenly
function placesBetween(a,b,t,F){const s=q=>{const m=q.rel,z=-m[14];return[m[12]/z*q.F,m[13]/z*q.F,Math.log(z/q.F)];},A=s(a),B=s(b),q=A.map((v,i)=>mix(v,B[i],t)),z=exp(q[2])*F;return unquat(slerp(quat(a.rel),quat(b.rel),t),[q[0]*z/F,q[1]*z/F,-z]);}
// which picture of her cloth and hair is shown while the world of leg i stands still at the change: they flutter on, back into the scene
function clothAt(i,q,f){const l=LEGS[i],h=q.L.hold/2,u=i===q.j?q.x+h+1:h-q.x;if(l.k==='T'||l.k==='Z')return f;if(l.id==='W')return f;if(l.k==='E')return u<=0?f:i===q.j?CITY.cloth(l.b-1).f+Math.hypot(u,3)-3:CITY.cloth(l.a).f+3-Math.hypot(u,3);return u<=0?f:i===q.j?l.b-1-(Math.hypot(u,3)-3):l.a+Math.hypot(u,3)-3;}
// called by the scenes for the rider item: hands it over (peek) or bends it towards the other world
function journeyRider(it){if(!JX||it.jx)return;it.jx=1;if(!JX.peek&&LEGS[JX.leg].k==='Z'&&it.cam.w0!==it.cam.w){/* she has her own place there: whatever a link does to the eye, she keeps the place before the eye the scene has given her */for(const[m,c]of[['m',it.cam],['pm',it.pcam]])it[m]=M.mul(c.w,M.mul(M.invRigid(c.w0),it[m]));}if(JX.me&&JX.me.held){const h=JX.me;it.m=M.mul(it.cam.w,h.rel);it.pm=M.mul(it.pcam.w,h.rel);it.P=it.P0=h.P;it.broom=h.broom;it.f=h.f;it.f0=h.f-.5;it.lit=null;}const rel=M.mul(M.invRigid(it.cam.w),it.m),own_={rel,F:it.cam.F,P:it.P,broom:it.broom,f:it.f,cw:it.cam.w};if(JX.peek){JX.got=own_;return;}const own=RUNON.to(own_);const o=JX.other,q=JX.link;
 const nose=()=>{const g=LEGS[JX.leg],l=LINKS[JX.leg],a=g.k==='D'?COASTP.nose(g.a+JX.n-JT().leg[JX.leg].from):l&&l.nose?l.nose(JX.n-JT().cut[JX.leg]):0;if(abs(a)<.01)return;const turn=(c,m)=>{const r=M.mul(M.invRigid(c.w),m),p=[r[12],r[13]+.25,r[14]];return M.mul(c.w,M.mul(M.tr(...p),M.mul(M.rx(rad(a)),M.mul(M.tr(-p[0],-p[1],-p[2]),r))));};it.m=turn(it.cam,it.m);it.pm=turn(it.pcam,it.pm);if(it.mr)it.mr=turn(it.cam,it.mr);};
 if(q&&!q.L.one&&!(JX.me&&JX.me.held)){it.f=clothAt(JX.leg,q,it.f);it.f0=min(it.f0,it.f);}if(!o||JX.w<=0){nose();return;}
 // both worlds see her through one lens that glides from the one to the other: the depth of her is stretched by the ratio of the lenses
 const F=Math.exp(mix(Math.log(own.F),Math.log(o.F),JX.w)),m=placesBetween(own,o,JX.w,F),z=own.F/F,mz=m.map((v,i)=>i%4===2?v*z:v);
 it.m=M.mul(it.cam.w,mz);it.pm=M.mul(it.pcam.w,mz);it.mr=M.mul(it.cam.w,m);it.P=it.P0=posesBetween(own.P,o.P,JX.w);it.broom=between(own.broom,o.broom,JX.w);it.mix={b:o.held?o.f:clothAt(2*q.j+1-JX.leg,q,o.f),t:JX.w};it.lit=null;nose();}
// runs a scene without drawing: gives her pose and the grading of picture f
function journeyPeek(k,f){const r=peekScene(k,f),h=LEGS.find(l=>l.k===k).still;if(!h||f<=h[0])return r;const w=sstep(h[0],h[1],f),q=8+7*sin((f-h[0])*.16),o=peekScene(k,h[2]-q);return{...r,rel:placesBetween(r,o,w,r.F),P:posesBetween(r.P,o.P,w),broom:between(r.broom,o.broom,w),f:w<.5?r.f:o.f,held:1};}
function peekScene(k,f){const S=SCENES[k==='G'?'A':k],no=()=>{},N=['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','generateMipmap','blitFramebuffer'],cx=CAMX,co=CAMO,jx=JX,sw=SWING;for(const m of N)gl[m]=no;let out;JX={peek:1};CAMX=CAMO=null;const sk=SHOTK;SHOTK=k;SWING=EYEBACK.swing(swingOf(k,f),k);try{out=S.frame(f+1e-4,lifeT(f+1e-4,k),k);}finally{SHOTK=sk;for(const m of N)delete gl[m];}const g={...GRADE0,...out.grade,tone:toneAt(f,k)},r=JX.got;JX=jx;CAMX=cx;SWING=sw;CAMO=co;return{...r,grade:g};}
// light of the scene that gives a wanted colour in the finished picture: table from 0..1, per channel
function gradeInv(g,own){g={...GRADE0,...g};const P=POST,n=512,J=gradeInv,R=J.ramp||=(()=>{const t=tex2D(n,1,gl.RGBA32F,{nearest:true}),d=new Float32Array(n*4);for(let i=0;i<n;i++){const v=J.v(i/(n-1));d.set([v,v,v,1],i*4);}gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.FLOAT,d);return t;})(),O=J.o||=new RT(n,1,1,{fmt:gl.RGBA32F,nearest:true}),T=own||(J.t||=tex2D(256,1,gl.RGBA16F));
 O.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(P.fin,{uC:R,uB:P.black,uPx:[0,0],uExp:g.exp,uBloom:0,uSat:g.sat,uCon:g.con,uVig:0,uCA:0,uSharp:0,uLift:g.lift,uGamma:g.gamma,uGain:g.gain,uFade:1,uShk:[0,0,1],uT0:g.tone[0],uT1:g.tone[1],uT2:g.tone[2],uGrain:0,uDith:0,uSeed:0,uLin:0});
 const d=new Float32Array(n*4);gl.readPixels(0,0,n,1,gl.RGBA,gl.FLOAT,d);const o=new Float32Array(1024);for(let c=0;c<3;c++){let i=0;for(let q=0;q<256;q++){const w=q/255;while(i<n-2&&d[(i+1)*4+c]<w)i++;const a=d[i*4+c],b=d[(i+1)*4+c],u=clamp((i+clamp((w-a)/max(1e-5,b-a)))/(n-1));o[q*4+c]=min(J.v(u),7);}}
 for(let q=0;q<256;q++){const a=o.subarray(q*4,q*4+3),s=[...a].sort((x,y)=>x-y);for(let c=0;c<3;c++)a[c]=min(a[c],s[1]*1.5+.02);}   // near white a channel can run away: no coloured glow
 gl.bindTexture(gl.TEXTURE_2D,T);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,1,gl.RGBA,gl.FLOAT,o);J.last=o;if(!own)J.tab=o;return T;}
gradeInv.v=u=>20*u*u*u;
const sceneLight=c=>c.map((v,i)=>gradeInv.tab[clamp(Math.round(v*255),0,255)*4+i]);
// veil over the picture: uV premultiplied colour of the finished picture + cover, drawn out away from the vanishing point; before that the extra turn of the camera smears the world
const FS_VEIL=`in vec2 uv;uniform sampler2D uC,uV,uInv;uniform vec2 uVan;uniform float uRad,uTop;uniform int uN;out vec4 o;
vec3 iv(vec3 c){c=c*(255./256.)+.5/256.;return vec3(texture(uInv,vec2(c.r,.5)).r,texture(uInv,vec2(c.g,.5)).g,texture(uInv,vec2(c.b,.5)).b);}
void main(){vec4 v=vec4(0.);vec2 d=(uv-uVan)*uRad;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<uN;i++)v+=texture(uV,uv+d*((float(i)+j)/float(uN)-.5));v/=float(uN);vec3 e=texture(uC,uv).rgb;if(v.a<.002){o=vec4(e,1.);return;}
 // laid over the finished picture, not over its light: thin mist before something dark stays mist and takes no colour of its own from the grading
 vec3 c=clamp(v.rgb/v.a,0.,1.),lo=vec3(0.),hi=vec3(1.);float a=min(v.a*1.004,1.);for(int i=0;i<10;i++){vec3 m=(lo+hi)*.5,g=step(iv(m),e);lo=mix(lo,m,g);hi=mix(m,hi,g);}vec3 q=(lo+hi)*.5;vec3 l=max(iv(mix(q,c,a))+(e-iv(q))*(1.-a),0.);if(uTop>0.)l=min(l,mix(max(e,vec3(uTop)),vec3(uTop),a));o=vec4(l,1.);}`;   // uTop: a layer without glow stays under the light at which the glow begins
const FS_SPIN=`in vec2 uv;uniform sampler2D uC;uniform mat4 uR;uniform float uF,uAsp,uSh;out vec4 o;void main(){vec3 d=vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.),q=mat3(uR)*d;vec2 p=q.xy/max(-q.z,.05)*uF/vec2(uAsp,1.)*.5+.5,v=clamp((p-uv)*uSh,-.25,.25);float l=length(v*vec2(textureSize(uC,0)));if(l<1.){o=texture(uC,uv);return;}int n=int(clamp(l*.9,6.,90.));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 s=vec3(0.);for(int i=0;i<n;i++)s+=min(texture(uC,uv+v*((float(i)+j)/float(n)-.5)).rgb,vec3(40.));o=vec4(s/float(n),1.);}`;
// called by composite between the world and the girl
function journeyVeil(cur,nxt){const J=JX,P=POST;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);if(J.spin){J.ps=P.jspin||=new Prog('jspin',FS_SPIN);nxt.bind();fsq(P.jspin,{uC:cur.tex[0],uR:J.spin,uSh:J.shut||.6,uF:J.F||1.43,uAsp:ASP});[cur,nxt]=[nxt,cur];}
 // two fronts of rain at once: what stands in the sea (rocks, buoys, gulls) comes after the water and the rain of both, the farther first, else one front's water cuts off the other's things
 const rains=J.seen.filter(q=>q.L.type==='rain'),past=VEILS.rain.past(J),two=rains.length>1||past.length>0,jobs=J.seen.map(q=>()=>VEILS[q.L.type].draw(q.x,q.L,J,two));if(two)jobs.push(()=>RAINSEA.solids([...rains.filter(q=>q.L.water&&!past.some(p=>p.L===q.L)&&(!q.L.on||q.L.on(q.x)>.002||q.L.stays&&q.x>0)).map(q=>({...q,on:rains.find(r=>VEILS.rain.before(r.L)===q.L)})).reverse(),...past],J));
 jobs.push(()=>STORMSEA.draw(J));   // the storm sea lies over both fronts: one water, 68g_storm_sea.js
 for(const job of jobs){const R=job();for(const r of Array.isArray(R)?R:R?[R]:[]){if(r.pass){nxt.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);r.pass(cur,nxt);[cur,nxt]=[nxt,cur];continue;}P.jveil||=new Prog('jveil',FS_VEIL);nxt.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(P.jveil,{uC:cur.tex[0],uV:r.tex[0],uInv:J.inv,uVan:r.van||[.5,.5],uRad:r.rad||0,uTop:r.dull?J.th*r.dull:0,uN:r.rad?r.n||14:1});[cur,nxt]=[nxt,cur];}}
 return[cur,nxt];}
// what a scene draws over the girl (spray, sparks) goes under as she goes into the link: L.near [from, to] pictures from the change
function journeyPost(post,cur){const x=JX.link.x,L=JX.link.L,h=L.hold/2,[a,b]=L.near||[h+18,h+4],k=1-sstep(a,b,abs(x));if(k<=0)return;if(k>=1){post(cur);return;}const P=POST,m=P.jpost||=new RT(W,H,1);m.bind();gl.disable(gl.BLEND);fsq(P.copy,{uC:cur.tex[0]});post(m);cur.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendColor(0,0,0,k);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);fsq(P.copy,{uC:m.tex[0]});gl.disable(gl.BLEND);}
// called by composite after the girl: what passes between the camera and her
function journeyFront(cur,nxt){const J=JX,P=POST,z=J.seen.at(-1);if(!z)return[cur,nxt];
 // drops of two fronts of rain: both fall, each comes and goes on its own ramp
 for(const q of z.L.type==='rain'?J.seen.filter(v=>v.L.type==='rain'):[z]){const V=VEILS[q.L.type],r=V.front?V.front(q.x,q.L,J):null;if(!r)continue;P.jveil||=new Prog('jveil',FS_VEIL);nxt.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(P.jveil,{uC:cur.tex[0],uV:r.tex[0],uInv:J.inv,uVan:r.van||[.5,.5],uRad:r.rad||0,uN:r.rad?r.n||14:1});[cur,nxt]=[nxt,cur];}
 return[cur,nxt];}
// ---- the flight: where the camera of a world really is. What she flies through stands still in that world and is seen from there; it never has a movement of its own. ----
const rolledCam=(k,f)=>{const j=JOURNEY;JOURNEY=1;try{return SCENES[k].at(f);}finally{JOURNEY=j;}};
const rolledD=f=>{const j=JOURNEY;JOURNEY=1;try{return SCENES.D.camAt(f).env;}finally{JOURNEY=j;}};
const CAMS={V:f=>SCENES.V.cam(f),T:f=>SCENES.T.camAt(f),S:f=>SCENES.S.camAt(f),A:f=>SCENES.A.camAt(f),G:f=>SCENES.A.camAt(f),B:f=>SCENES.B.camAt(f),C:f=>SCENES.C.at(f),D:f=>rolledD(f),E:f=>CITY.view(f),F:f=>SCENES.F.rig(f).cc,H:f=>rolledCam('H',f),I:f=>{const j=JOURNEY;JOURNEY=1;try{return SCENES.I.cam(f);}finally{JOURNEY=j;}},J:f=>SCENES.J.camAt(f),K:f=>rolledCam('K',f),L:f=>SCENES.L.cam(f<2860?0:f<2950.5?1:2,f),M:f=>SCENES.M.camAt(f),N:f=>rolledCam('N',f),Z:f=>SCENES.Z.camAt(f)};
// In the flight without a cut she is always seen from behind. Where a scene shows her further round than BEHIND[0] degrees, its camera swings about her, up to BEHIND[1] at most, and steps back a little; she, the world and all light stay where they are.
// SWING: the turn for the picture being drawn (R, o: turn and shift in the axes of the camera), used by mkCam and riderPose
const BEHIND=[16,26];
// m: her place in the axes of the camera
function swingFor(m,w=1){const p=[m[12],m[13],m[14]],x=-m[8],z=m[10],d=Math.atan2(x,z)-Math.atan2(p[0],-p[2]),a=Math.atan2(sin(d),cos(d)),b=abs(a)/PI*180,[A,B]=BEHIND;if(b<=A)return null;
 const th=-Math.sign(a)*rad(b-A-(B-A)*(1-exp(-(b-A)/(B-A))))*sstep(.25,.6,Math.hypot(x,z))*w,R=M.ry(th),k=1+.45*(1-cos(th));return abs(th)>1e-4?{R,th,k,o:V.sub(p,M.dir(R,V.mul(p,k)))}:null;}
const swingOf=(()=>{const own=riderPose,c=new Map();riderPose=f=>{const q=own(f);return SWING?{...q,p:V.mul(q.p,SWING.k),ypr:[q.ypr[0]-SWING.th,q.ypr[1],q.ypr[2]]}:q;};
 return(k,f)=>{if(k==='I'&&TRAINPASS.I(f))return null;if(k==='D'||k==='T'||k==='Z'||k==='S'||k==='E'||k==='V'||(k==='L'&&!LWOOD.own))return null;if(k==='K'&&LEGS.some(l=>l.id==='W'))f=COUNTRY.pose(f);const key=k+f;if(c.has(key))return c.get(key);const o=RUNON.swinging(k,f,f=>poseM(own(f)));if(c.size>4e3)c.clear();c.set(key,o);return o;};})();
// worlds that move past a resting camera: how far she has come in them
const DRIFT={H:f=>V.mul(SCENES.H.fd,8.3*f),N:f=>V.mul(SCENES.N.fd,8.3*f),I:f=>[0,0,-iShift(f)]};
// the flight through world <leg>, one entry a picture: w camera (4x4, with place), v way of one picture, off: what the turns of the links (camA, camB; gas, gasB: her speed before and after the change) add to the place in the scene. Her way bends with the camera: looking up she climbs.
function journeyFlight(leg){const C=journeyFlight.c||={};if(C[leg])return C[leg];const T=JT(),l=LEGS[leg],a=T.leg[leg].from,N=T.leg[leg].to-a,la=LINKS[leg]||ENDING,lb=LINKS[leg-1],keep=[CAMX,CAMO,JX,SWING];journeyScene(l.k);CAMX=CAMO=JX=SWING=null;
 const last=leg===LEGS.length-1,fs=Array.from({length:N+1},(_,i)=>{const v=l.a+i;return clamp(v,l.a,l.b-.01);}),cs=fs.map(f=>{SWING=swingOf(l.k,f);const c=CAMS[l.k](f);SWING=null;return c;}),ps=cs.map((c,i)=>DRIFT[l.k]?V.add(c.pos,DRIFT[l.k](fs[i])):c.pos.slice()),vs=ps.map((p,i)=>i<N?V.sub(ps[i+1],p):V.sub(p,ps[i-1]));
 const turn=i=>{const xa=a+i-(T.cut[leg]??T.n),xb=a+i-(T.cut[leg-1]??-1e9),A=la&&la.camA?la.camA(xa):[0,0,0],B=lb&&lb.camB?lb.camB(xb):[0,0,0];return{A,B,gA:la&&la.gas?la.gas(xa):1,gB:lb&&lb.gasB?lb.gasB(xb):1};},oA=[[0,0,0]],dB=[],W=[],v=[];
 for(let i=0;i<=N;i++){const t=turn(i),R=[...cs[i].w.slice(0,12),0,0,0,1],Ri=M.invRigid(R),bend=(q,g)=>V.mul(M.dir(R,M.dir(camTurn([q[3]??q[0],q[4]??q[1],0]),M.dir(Ri,vs[i]))),g),a1=V.sub(bend(t.A,t.gA),vs[i]),b1=V.sub(bend(t.B,t.gB),vs[i]);if(i<N)oA.push(V.add(oA[i],a1));dB.push(b1);W.push(M.mul(M.mul(R,camTurn(t.B)),camTurn(t.A)));v.push(V.add(V.add(vs[i],a1),b1));}
 const oB=Array(N+1).fill([0,0,0]);for(let i=N-1;i>=0;i--)oB[i]=V.sub(oB[i+1],dB[i]);const off=oA.map((o,i)=>V.add(o,oB[i]));W.forEach((w,i)=>{w[12]=ps[i][0]+off[i][0];w[13]=ps[i][1]+off[i][1];w[14]=ps[i][2]+off[i][2];});
 [CAMX,CAMO,JX,SWING]=keep;return C[leg]={w:W,v,off,F:cs[0].F,F1:cs[N].F,pos:cs.map(c=>c.pos),bent:off.some(o=>Math.hypot(...o)>1e-6),N,a};}
// link j seen from picture x (from the change): rel: camera there against the camera at the change (in units of the world it is in), way: her way of this picture in the camera's own axes, F: focal length,
// dir: her way at the change, up: the sky, both in the axes of the camera at the change, step: way of one picture at the change. Before -hold/2 it is the old world, after hold/2 the new one; between them she flies on and both worlds stand still.
function journeyView(j,x){const T=JT(),L=LINKS[j],h=L.hold/2,A=journeyFlight(j),B=journeyFlight(j+1),   // both ways always: the light of a veil would jump where one of them was dropped
  n=T.cut[j]+x,end=(q,i)=>{const w=q.w[i],m=M.invRigid(w),s=Math.hypot(...q.v[i]);return{m,dir:V.mul(M.dir(m,q.v[i]),1/s),up:M.dir(m,[0,1,0]),step:s};},R=(L.rig||={}),a0=A&&(R.a||=end(A,A.N)),b0=B&&(R.b||=end(B,0)),a=a0||b0,b=b0||a0,at=(q,e)=>{const i=clamp(n-q.a,0,q.N),k=min(floor(i),q.N-1),t=i-k,w=camBetween(q.w,i);return{rel:M.mul(e.m,w),way:M.dir(M.invRigid(w),V.mix(q.v[k],q.v[k+1],t))};},m=sstep(-h,h,x),I=M.id();
 const c=x<-h?at(A,a):x>h?at(B,b):{rel:I,way:V.mix(V.mul(a.dir,a.step),V.mul(b.dir,b.step),m)};return{...c,a,b,m,F:A&&B?Math.exp(mix(Math.log(A.F1),Math.log(B.F),m)):A?A.F1:B.F};}
let BANK=-16;   // she lies into the long turn over the water
const camTurn=([p,y,r])=>M.mul(M.ry(-rad(y)),M.mul(M.rx(rad(p)),M.rz(rad(r))));
function journeyScene(k){if(k==='K'&&LEGS.some(l=>l.id==='W'))SCENES.K=COUNTRYSCENE;const S=SCENES[k==='G'?'A':k];if(!S.ready){S.init(QUAL);S.ready=true;}
 // the land of the train and the wood she sinks into are one: its trees make room for those of the wood, so both are set up before either is drawn
 if((k==='T'||k==='I'||k==='V'||k==='Z')&&!CANOPY.set){/* T: the mountains round the train are hers, also when a page starts in the middle */for(const q of['I','L','T'])if(!SCENES[q].ready){SCENES[q].init(QUAL);SCENES[q].ready=true;}SCENES.L.room(0);CANOPY.wood();CANOPY.set=1;}
 if(!(S.warm||={})[k]){S.warm[k]=1;journeyScene.n=(journeyScene.n||0)+1;const l=LEGS.find(l=>l.k===k&&l.id!=='D0')||LEGS.find(l=>l.k===k);S.frame(l.a+20,(l.a+20)/FPS,k);}return S;}
// draws picture n of the journey
// setting up a world draws: if that happened while a picture was under way, the picture is drawn once more, else the first picture after loading (of every part of the film) could show another world
function drawJourney(n,opt={}){
 paintPicture(opt.target,target=>{
  const a=journeyScene.n,frame={...opt,target};
  drawJourneyOnce(n,frame);
  if(journeyScene.n!==a)drawJourneyOnce(n,frame);
 },opt.filmFrame);
}
function drawJourneyOnce(n,opt={}){n=clamp(n,0,journeyLength()-.01);JNOW=n;if(LAY.takes(n))return LAY.draw(n,opt);if(ASCENT.takes(n))return ASCENT.draw(n,opt);const s=journeyAt(n),K=s.link,X=K?K.L.cross??min(K.L.hold/2,9):0;let t=opt.target||null;
 const side=(leg,target,bare)=>{const l=LEGS[leg],S=journeyScene(l.k),q=!bare&&K&&(leg===K.j||leg===K.j+1)?K:null,
   // a link through which one looks into the next world (VEILS.*.eye) says from where that world is seen before the change, and which of its pictures
   ey=bare||(q&&leg===q.j+1&&q.x<0?q:null),E=ey&&VEILS[ey.L.type].eye?VEILS[ey.L.type].eye(ey.x,ey.L):null,f=E?E.f:s.f(leg),seen=bare?[]:s.seen(leg);for(const v of seen)for(const j of[v.j,v.j+1])journeyScene(LEGS[j].k);   // both worlds of every link in sight are set up before anything is drawn: the first picture of a world goes through the same targets
  // the lean of her body looks ahead and back (27f_ride_feel.js): the ways of the neighbouring legs are set up now too, never in the middle of a picture
  for(const j of[leg-1,leg,leg+1])if(LEGS[j]&&(j===leg||(j<leg?n-JT().cut[j]:JT().cut[leg]-n)<(j>leg&&l.k==='E'&&j===LEGS.length-1?90:240))){journeyScene(LEGS[j].k);journeyFlight(j);}
  const mst=MASTER.has(l.k);if(mst)journeyScene('S');
  JX=null;CAMX=CAMO=null;
  if(q||seen.length||mst){const me0=journeyPeek(l.k,f),me=E?me0:RUNON.at(leg,n,me0);if(mst){me.held=1;me.grade={...GRADE0,bloom:.075,th:1.05,vig:.22,con:.03,sat:1,tone:toneAt(MASTER.F0,'S')};}else me.grade=SEAMGRADE.of(q,leg,me.grade);JX={link:q,seen,leg,me,F:me.F,th:.96*(me.grade.th??1.1),other:null,w:0,n,inv:gradeInv(me.grade)};
   if(q){const A=leg===q.j,o=A?q.j+1:q.j,w=sstep(-q.L.pose,q.L.pose,q.x);JX.side=A?'A':'B';JX.w=q.L.one?0:A?w:1-w;if(JX.w>0){journeyScene(LEGS[o].k);JX.other=RUNON.at(o,n,journeyPeek(LEGS[o].k,s.f(o)));if(MASTER.has(LEGS[o].k))JX.other.held=1;JX.inv=gradeInv(me.grade);}const V=VEILS[q.L.type];JX.tint=V.tint?V.tint(q.x,q.L,JX):null;JX.wind=V.wind?V.wind(q.x,q.L,JX):1;const z=V.haze?V.haze(q.x,q.L,JX):null;if(z){JX.haze=z[0];JX.hazeC=z[1]?sceneLight(z[1].map(c=>c*z[0])).map(c=>c/z[0]):[-1,0,0];/* no colour: the cloud behind her closes in before her */}}else{const v=seen.find(v=>v.L.front||v.L.storm);if(v)JX.tint=VEILS[v.L.type].tint(v.x,v.L,JX);}   // the light over the sea goes long before the change
   // the turns of the links, and the way bent with them (place of this picture and of the one before, for the motion blur)
   const la=LINKS[leg]||ENDING,lb=LINKS[leg-1],T=JT(),turn=d=>{const a=la&&la.camA?la.camA(n+d-(T.cut[leg]??T.n)):null,b=lb&&lb.camB?lb.camB(n+d-T.cut[leg-1]):null;return a||b?M.mul(camTurn(b||[0,0,0]),camTurn(a||[0,0,0])):null;},c=turn(0);
   if(c){const p=turn(-1),r=M.mul(M.invRigid(p),c);if(Math.hypot(c[1],c[2],c[6])>1e-6)CAMX=c;if(Math.hypot(r[1],r[2],r[6])>.002){JX.spin=r;JX.shut=(la&&la.shut)||0;/* shut: how long a link lets the turn of its camera smear, in pictures; .6 if it does not say */}}
   const J=journeyFlight(leg);if(J.bent){const i=clamp(n-J.a,0,J.N),k=min(floor(i),J.N-1),g=(L,u)=>V.mix(L[k],L[k+1],u),P0=g(J.pos,i-k),O0=g(J.off,i-k),d=V.sub(J.pos[k+1],J.pos[k]),e=V.sub(J.off[k+1],J.off[k]),dd=V.dot(d,d)||1;CAMO=p=>V.add(p,V.mad(O0,e,clamp(V.dot(V.sub(p,P0),d)/dd,-1.5,1.5)));}}
  if(E){CAMX=E.X;CAMO=E.O;}
  for(const v of seen){journeyFlight(v.j);journeyFlight(v.j+1);journeyView(v.j,v.x);}   // before the scene draws: this may have to set up both worlds, and setting up draws
  const same=mst||bare?null:JSAME.at(leg,n,l,f);
  JCAR=l.k==='F'&&f<838?carIn:null;JLIGHT.k=mst?'S':l.k;JLIGHT.F=mst?MASTER.cam(n).F:CAMS[l.k](f).F;JOURNEY=1;SWING=EYEBACK.swing(swingOf(l.k,f),l.k);const out=mst?SCENES.S.frame(MASTER.F0,n/FPS,'S',{cam:MASTER.cam(n),pc:MASTER.cam(n-.36)}):S.frame(f,lifeT(f,l.k),l.k,l.k==='S'&&MASTER.before(n)?{cam:MASTER.cam(n),pc:MASTER.cam(n-.36)}:null);JOURNEY=0;SWING=null;JCAR=null;JLIGHT.k=null;COUNTRY.view=null;let g={...out.grade,tone:toneAt(mst?MASTER.F0:f,mst?'S':l.k)};if(same)g=same(g);g=SEAMGRADE.of(q,leg,g);if(q&&(q.L.type==='cloud'||q.L.type==='thunder'))g.bloom=(g.bloom||0)*(1-.95*sstep(46,26,abs(q.x)));   // the glow of a scene takes bright mist for a lamp
  if(bare&&bare.L.type==='spell')g.vig=0;if(bare&&bare.L.type==='thunder'){g.bloom=(g.bloom||0)*(1-.95*sstep(46,26,abs(bare.x)));g.vig=0;}   // drawn ahead: the same glow as after the change, the dark corners come once only
  const inv=JX&&JX.inv;JX=null;CAMX=CAMO=null;let rt=JLIGHT.air(out.rt,mst?LEGS.findIndex(l=>l.k==='S'):leg,n,q&&q.L.type!=='match'?q.x:null);if(!bare&&q&&leg===q.j+1&&VEILS[q.L.type].whole)rt=VEILS[q.L.type].whole(q.x,rt,CAMS[l.k](f).F,inv);/* a link that lies over the whole picture of the new world, she in it */finishFrame(rt,g,bare&&bare.L.type==='spell'?7:(opt.seed??floor(n*7))%997,target);};
 // a link that shows the next world ahead of her through its own (V.ahead) has that picture drawn first: the real place as it will be, without her
 for(const v of s.seen(s.i)){const V=VEILS[v.L.type];if(!V.ahead||!V.ahead(v.x,v.L)||LEGS[v.j+1].id==='W')continue;const P=POST,u=P.ahead||=new RT(OW,OH);NORIDER=V.her&&V.her(v.x)?0:1;side(v.j+1,u.fb,v);NORIDER=0;V.next=u.tex[0];}
 const w=K&&!K.L.one?sstep(-X,X,K.x):0;if(!K||w<=0||w>=1){side(s.i,t);return;}
 const P=POST,m=P.seam=P.seam||[new RT(OW,OH),new RT(OW,OH)];side(K.j,m[0].fb);side(K.j+1,m[1].fb);gl.bindFramebuffer(gl.FRAMEBUFFER,t);gl.viewport(0,0,OW,OH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(P.mix,{uA:m[0].tex[0],uB:m[1].tex[0],uW:w});}
const VEILS={};
let NORIDER=0;
