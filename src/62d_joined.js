// ---------- the first film with its shots of one place joined (letter Q of tools/render_part.mjs) ----------
// The old film is untouched: everything here is switched on only while a Q picture is drawn (QOV).
// A join of kind 'ease': the two shots already fly one course, and only she and the eye hop. The first L pictures of the second shot are drawn again,
// starting exactly where the first shot would have gone on (place and speed) and gliding onto their own course.
// A join of kind 'between': L new pictures between picture 'end' of the first shot and picture 'begin' of the second. She and the eye take the one smooth way that leaves the first
// with its speed and arrives in the second with its speed; both skies are flown on (the first) and back (the second), and the new one streams in from far ahead (vp) outwards.
const QJOINS=[{id:'GA',kind:'ease',end:1370,begin:0,L:30},{id:'AN',kind:'between',a:'A',end:101,b:'N',begin:3227,L:75},{id:'NH',kind:'between',a:'N',end:3372,b:'H',begin:2000,L:60,vp:[.5,.6]},{id:'BD',kind:'between',a:'B',end:207,b:'D',begin:409,L:100,vp:[.58,.56],sw:[.06,.40],put:'BD'},{id:'CK',kind:'between',a:'C',end:408,b:'K',begin:2519,L:90,vp:[.46,.5],sw:[.12,.62],put:'CK'},{id:'JM',kind:'between',a:'J',end:2512,b:'M',begin:3071,L:90,vp:[.42,.5],sw:[.2,.75],put:'JM'},{id:'END',kind:'tail',a:'M',end:3226,L:60}];
let QOV=null;
const qTable=()=>{let n=0;return QJOINS.map(j=>{const o={...j,from:n,to:n+j.L};n+=j.L;return o;});},qLength=()=>qTable().at(-1).to;
// what is left of a jump d in place and dv in speed after k of L pictures: all of it at 0, nothing at L, no corner at either end
const qRest=(d,dv,k,L)=>{const u=clamp(k/L),u2=u*u,u3=u2*u;return d*(2*u3-3*u2+1)+dv*L*(u3-2*u2+u);};
// (the meadow poses her in the lens of its own track and sets her back, the cliff has her solved places)
const qRel=f=>{const q=flyPose(f);const m=f>=409&&f<784?flyGlide(f):poseM(f>=208&&f<409?qMeadow(q):q);return{p:[m[12],m[13],m[14]],r:quat(m),q,P:riderParams(f,q),look:RLOOK[q.k]?RLOOK[q.k](f,q):{},broom:broomShape(q,RBROOM[q.k]?RBROOM[q.k](f,q):{})};};
function qEase(j,k){const a1=qRel(j.end),a0=qRel(j.end-1),b0=qRel(j.begin),b1=qRel(j.begin+1),f=j.begin+k,b=qRel(f),w=qRest(1,0,k,j.L);
 const p=b.p.map((v,i)=>{const va=a1.p[i]-a0.p[i],vb=b1.p[i]-b0.p[i];return v+qRest(a1.p[i]+va-b0.p[i],va-vb,k,j.L);}),
  r=slerp(b.r,a1.r,w);
 return{p,r,P:posesBetween(b.P,a1.P,w),broom:between(b.broom,a1.broom,w)};}
function qRider(it){
 // one bag on one back in the scenes themselves too: the hills set her up like a shot of the short film (V 1199-1211 wore the bag 5 cm higher)
 if(LAY.now)for(const P of[it.P,it.P0])if(P){P.packUp=0;P.packS=1;}
 if(QOV&&QOV.lay||LAY.now&&LAY.now.id==='D0')return LAY.rider(it);const o=QOV&&QOV.rider;if(!o)return it;const m=unquat(o.now.r,o.now.p),pm=unquat(o.prev.r,o.prev.p);
 it.m=M.mul(it.cam.w,m);it.pm=M.mul(it.pcam.w,pm);it.P=o.now.P;it.P0=o.prev.P;it.broom=o.now.broom;if(o.now.look)it.look=o.now.look;return it;}
// the camera of the deck scene: the same easing of its turn, horizon and roll
function qSkyCam(j){const S=SCENES.A,own=S.cam.bind(S),a1=own(j.end),a0=own(j.end-1),b0=own(j.begin),b1=own(j.begin+1);
 return f=>{const c=own(f);if(f<j.begin-1||f>=j.begin+j.L)return c;const k=f-j.begin,o={...c};for(const n of['yaw','v','r']){const va=a1[n]-a0[n],vb=b1[n]-b0[n];o[n]=c[n]+qRest(a1[n]+va-b0[n],va-vb,k,j.L);}return o;};}
// the far sky is measured per shot (SKYFAR): it glides from the first shot's to the second's. A far cloud is restated as seen at the picture where the second shot begins
function qSkyFar(j,w){const S=SCENES.A,A=SKYFAR.A,G=SKYFAR.G,at=o=>{if(!o)return null;const[az,el,size]=S.far(o,j.begin);return[j.begin,az,o[2]*o[4]/max(size,1e-6),el,size];},
 both=(a,b)=>{a=at(a);b=at(b);a=a||[...b.slice(0,4),0];b=b||[...a.slice(0,4),0];b[1]-=360*Math.round((b[1]-a[1])/360);return between(a,b,w);},
 o={...between(A,G,w),hero:Array.from({length:max(A.hero.length,G.hero.length)},(_,i)=>both(A.hero[i],G.hero[i])),tower:both(A.tower,G.tower)};return o;}
// from p0 with speed v0 to p1 with speed v1 in n pictures, k of them gone
const qWay=(p0,v0,p1,v1,k,n)=>{const u=k/n,u2=u*u,u3=u2*u;return p0*(2*u3-3*u2+1)+v0*n*(u3-2*u2+u)+p1*(-2*u3+3*u2)+v1*n*(u3-u2);};
function qBetween(a1,a0,b0,b1,k,n){const u=clamp(k/n),w=u*u*(3-2*u);
 return{p:b0.p.map((v,i)=>qWay(a1.p[i],a1.p[i]-a0.p[i],v,b1.p[i]-v,u*n,n)),r:slerp(a1.r,b0.r,w),P:posesBetween(a1.P,b0.P,w),look:between(a1.look,b0.look,w),broom:between(a1.broom,b0.broom,w)};}
function qScene(key){const S=SCENES[key];if(!S.ready){S.init(QUAL);S.ready=true;}return S;}
// Every sky has a horizon in the picture: [the x its flight points at, its height at the middle of the picture, its roll]. The join turns both skies to one shared horizon, so nothing doubles.
const qDeck=S=>S===SCENES.A;
const qHz=(S,f)=>{if(qDeck(S)){const c=S.cam(f);return[640,c.v*720,180-c.r];}const[cx,cy,cg]=S.cam(f);return[cx,cy+(640-cx)*Math.tan(rad(cg)),cg];};
// a sky carried on beyond the first or last picture of its shot, at the speed it had there
const qOn=(fn,lo,hi)=>f=>{if(f>=lo&&f<=hi)return fn(f);const e=f<lo?lo:hi,a=fn(e),b=fn(f<lo?lo+1:hi-1),t=Math.abs(f-e),go=(x,y)=>typeof x==='number'?x+(x-y)*t:Array.isArray(x)?x.map((v,i)=>go(v,y[i])):x&&typeof x==='object'&&x.constructor===Object?Object.fromEntries(Object.keys(x).map(n=>[n,go(x[n],y[n])])):x;return go(a,b);};
// puts scene S under the join: its eye on the shared horizon hz(f); returns how to take it off again
function qPut(S,key,hz){const own={cam:S.cam,ground:S.ground,dp:S.dp},[lo,hi]=SHOTS.find(x=>x[0]===key).slice(1,3),cam=qOn(own.cam.bind(S),lo,hi-1);
 if(qDeck(S)){const n=S.dp.length,a=S.dp[n-2],b=S.dp[n-1];S.dp=S.dp.concat(Array.from({length:110},(_,i)=>b.map((v,m)=>m===2||m===3?v:v+(v-a[m])*(i+1))));S.cam=f=>{const h=hz(f);return{...cam(f),v:h[1]/720,r:180-h[2]};};}
 else{S.ground=f=>({...own.ground.call(S,clamp(f,lo,hi-1)),o:qOn(g=>own.ground.call(S,g).o,lo,hi-1)(f)});S.cam=f=>{const h=hz(f);return[h[0],h[1]-(640-h[0])*Math.tan(rad(h[2])),h[2]];};}
 return()=>{S.cam=own.cam;if(qDeck(S))S.dp=own.dp;else S.ground=own.ground;};}
let QMIX=null;
function qStream(j,k,texA,texB,vp,target){QMIX||=new Prog('qstream',G_NOISE+`in vec2 uv;uniform sampler2D uA,uB;uniform vec2 uVp;uniform float uR;out vec4 o;void main(){vec2 d=(uv-uVp)*vec2(1.7778,1.);float r=length(d),a=atan(d.y,d.x);
 // the front is ragged and drawn out along the flight, as the streaks are
 float e=(fbm2(vec2(a*5.,r*1.6),4)-.5)*.55+(n2(vec2(a*23.,r*3.))-.5)*.12,w=smoothstep(-.16,.16,uR*(1.+.45*r)-r-e);o=vec4(mix(texture(uA,uv).rgb,texture(uB,uv).rgb,w),1.);}`);
 const u0=(k+1)/(j.L+1),u=j.sw?clamp((u0-j.sw[0])/(j.sw[1]-j.sw[0])):u0,R=-.4+2.0*u*u*(.6+.4*u);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,OW,OH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(QMIX,{uA:texA,uB:texB,uVp:vp,uR:R});}
// joins with their own way for the eye: each entry puts a scene under the join and returns how to take it off
const qMeadow=q=>({...q,p:[q.p[0],q.p[1],q.p[2]*TRACKS.land.C.F/focal('C')]});
// the look of a camera matrix as heading, climb and roll, and back
const qLook=w=>{const f=M.dir(w,[0,0,-1]),r=M.dir(w,[1,0,0]),u=M.dir(w,[0,1,0]);return{yaw:Math.atan2(f[0],-f[2]),p:Math.asin(clamp(f[1],-1,1)),r:Math.atan2(r[1],u[1])};},qRot=(yaw,p,r)=>M.mul(M.ry(-yaw),M.mul(M.rx(p),M.rz(r)));
// both lands are seen with one climb and one roll, going from the meadow's to the hills'
function qLands(j,n){const C=SCENES.C,K=SCENES.K;if(!K.ready){K.init(QUAL);K.ready=true;}
 const oc=qStormOwn.C||(qStormOwn.C=C.at),ok=qStormOwn.K||(qStormOwn.K=K.at),a=[j.end-1,j.end].map(f=>qLook(oc.call(C,f).w)),b=[j.begin,j.begin+1].map(f=>qLook(ok.call(K,f).w));
 const by=(x,y)=>Math.atan2(sin(x-y),cos(x-y)),way=(i,m)=>{const e=a[1][m]+by(b[0][m],a[1][m]);return qWay(a[1][m],by(a[1][m],a[0][m]),e,by(b[1][m],b[0][m]),clamp(i,0,n),n);};return{a:a[1],b:b[0],way};}
const qStormOwn={};
// the evening sea: the eye swings round her, from beside her to behind. Both seas turn by the same angle all the way, on one climb and roll
const QSWING=-74;
function qSeaEye(j,n,second){const J=SCENES.J,M_=SCENES.M,S=second?M_:J,key=second?'M':'J',own=S.camAt,F=focal(key),[lo,hi]=SHOTS.find(x=>x[0]===key).slice(1,3),
 at=(k,f)=>spline(TRACKS.cam[k],f),a=[at('J',j.end-1),at('J',j.end)],b=[at('M',j.begin),at('M',j.begin+1)],way=(i,m)=>qWay(a[1][m],a[1][m]-a[0][m],b[0][m],b[1][m]-b[0][m],clamp(i,0,n),n),
 pos=qOn(f=>S.pos(f),lo,hi-1),mine=second?b[0][2]:a[1][2],speed=second?b[1][2]-b[0][2]:a[1][2]-a[0][2];if(!M_.ready){M_.init(QUAL);M_.ready=true;}
 S.camAt=f=>{const i=second?f-j.begin+n:f-j.end,u=clamp(i/n),s=u*u*u*(u*(u*6-15)+10),yaw=mine+speed*(second?i-n:i)*(second?sstep(.6*n,n,i):1-sstep(0,.4*n,i))+QSWING*(second?s-1:s),p=pos(f);
  return mkCam(camRot(F,way(i,0),way(i,1),rad(yaw)),[p[0],S.H0,p[1]],F);};return()=>{S.camAt=own;};}
const QPUT={
 JM:[(j,n)=>qSeaEye(j,n,false),(j,n)=>qSeaEye(j,n,true)],
 CK:[(j,n)=>{const S=SCENES.C,own=S.at,L=qLands(j,n),T=TRACKS.land.C,on=qOn(g=>spline(T.pos,g),208,j.end),e=on(j.end),h0=e[1]-S.fd.at(e[0],e[2]),
   // beyond the shot's last picture the eye keeps its height over the ground, up over the crest
   pos=g=>{const v=on(g).slice();if(g>j.end){let t=0,w=0;for(let m=-6;m<=6;m++){const q=on(g+m),k=Math.exp(-m*m/12);t+=k*Math.max(q[1],S.fd.at(q[0],q[2])+h0);w+=k;}v[1]=mix(v[1],t/w,sstep(j.end,j.end+14,g));}return v;};
   S.at=(f,g=f)=>{const i=f-j.end,R=qRot(L.a.yaw,L.way(i,'p'),L.way(i,'r')),p=pos(g),c=mkCam(R,p,T.F,.08,4e3);c.r=mkCam(R,p,focal('C'));return c;};return()=>{S.at=own;};},
  (j,n)=>{const S=SCENES.K,own=S.at,fr=S.frame,L=qLands(j,n),T=TRACKS.hills,pos=qOn(g=>spline(T.pos,g),j.begin,2820);
   S.at=(f,g=f)=>{const i=f-j.begin+n;return mkCam(qRot(L.b.yaw+.16*(1-sstep(.3*n,n,i)),L.way(i,'p'),L.way(i,'r')),pos(g),T.F,.08,4e3);};S.frame=(f,t)=>S.draw(f,t);return()=>{S.at=own;S.frame=fr;};}],
 // coast: the eye of the first shot flies on low over the sea ...
 BD:[(j,n)=>{const S=SCENES.B,own=S.camAt,a=own.call(S,j.end-1),b=own.call(S,j.end);S.camAt=f=>{if(f<=j.end)return own.call(S,f);const c=mkCam(b.w,V.add(b.pos,V.mul(V.sub(b.pos,a.pos),f-j.end)),b.F);c.E=false;return c;};return()=>{S.camAt=own;};},
  // ... and in the second it starts low off the cliff and climbs it to where the shot begins, above its top
  (j,n)=>{const S=SCENES.D,own=S.camAt,c=own.call(S,j.begin),d=own.call(S,j.begin+1),p1=c.env.pos,v1=V.sub(d.env.pos,p1),p0=[p1[0]+190,3,p1[2]+40],v0=[0,0,-1.25],q0=quat(M.ry(0)),q1=quat(c.env.w);
   S.camAt=f=>{if(f>=j.begin)return own.call(S,f);const k=clamp(f-j.begin+n,0,n),u=k/n,w=u*u*(3-2*u),up=u*u*u*(u*(u*6-15)+10);
    const p=[0,1,2].map(i=>i===1?mix(p0[1],p1[1],up)+v1[1]*n*(u*u*u-u*u):qWay(p0[i],v0[i],p1[i],v1[i],k,n)),rot=unquat(slerp(q0,q1,w),[0,0,0]);return{env:mkCam(rot,p,c.env.F,.08,9e3),fg:mkCam(rot,p,c.fg.F)};};return()=>{S.camAt=own;};}]};
function drawBetween(j,k,opt){const A=qScene(j.a),B=qScene(j.b),n=j.L+1,ra=qRel(j.end),ra0=qRel(j.end-1),rb=qRel(j.begin),rb1=qRel(j.begin+1),state=i=>qBetween(ra,ra0,rb,rb1,i,n);
 const hz=(S,f)=>j.put?[0,0,0]:qHz(S,f),ha=hz(A,j.end),ha0=hz(A,j.end-1),hb=hz(B,j.begin),hb1=hz(B,j.begin+1);hb[2]-=360*Math.round((hb[2]-ha[2])/360);hb1[2]-=360*Math.round((hb1[2]-ha[2])/360);
 const shared=i=>ha.map((v,m)=>qWay(v,v-ha0[m],hb[m],hb1[m]-hb[m],clamp(i,0,n),n));
 const P=POST,m=P.seam=P.seam||[new RT(OW,OH),new RT(OW,OH)],shot=(key,f,g,target)=>{const out=SCENES[key].frame(f,f/FPS,key);finishFrame(out.rt,{...out.grade,tone:toneAt(g,key)},floor((j.end+k+1)*7)%997,target);};
 // she is lit the same in both skies: her light glides from the first shot's to the second's
 const of=[A.qLight||A.light,B.qLight||B.light],u=(k+1)/n,w=u*u*(3-2*u),own=[A.light,B.light],lit=cam=>{if(!of[0]||!of[1])return{};const L0=of[0].call(A,j.end,cam),L1=of[1].call(B,j.begin,cam),o={};for(const x in L0)if(!x.startsWith('uPano')&&x in L1)o[x]=between(L0[x],L1[x],w);return o;};
 const off=j.put?QPUT[j.put].map(fn=>fn(j,n)):[qPut(A,j.a,f=>shared(f-j.end)),qPut(B,j.b,f=>shared(f-j.begin+n))];
 try{QOV={rider:{now:state(k+1),prev:state(k)},light:lit};
  [A,B].forEach((S,i)=>{if(!qDeck(S)&&own[i])S.light=(f,c)=>({...own[i].call(S,f,c),...lit(c)});});
  shot(j.a,j.end+k+1,j.end,m[0].fb);shot(j.b,j.begin-n+k+1,j.begin,m[1].fb);}
 finally{off.forEach(f=>f());[A,B].forEach((S,i)=>{if(!qDeck(S)&&own[i])S.light=own[i];});QOV=null;}
 const h=shared(n/2);qStream(j,k,m[0].tex[0],m[1].tex[0],j.vp||[.5,clamp(1-h[1]/720,.2,.85)],opt.target||null);}
// the last pictures: the eye eases off, she lifts her hand from the water, sits up and flies on ahead towards the light
function drawTail(j,k,opt){const S=qScene(j.a),n=j.L,e=j.end,a1=qRel(e),a0=qRel(e-1),F=focal(j.a),own=S.camAt,sit=flyPose(2600),P1=riderParams(2600,sit);
 const z1=-a1.p[2],z0=-a0.p[2],s1=[a1.p[0]/z1,a1.p[1]/z1],s0=[a0.p[0]/z0,a0.p[1]/z0],to=[(2*.575-1)*ASP/F,(1-2*.475)/F];
 const state=i=>{const u=clamp(i/n),w=sstep(0,.7,u),s=[0,1].map(m=>qWay(s1[m],s1[m]-s0[m],to[m],0,clamp(i,0,n),n)),z=exp(qWay(Math.log(z1),Math.log(z1/z0),Math.log(z1*6),.012,clamp(i,0,n),n));
  return{p:[s[0]*z,s[1]*z,-z],r:a1.r,P:posesBetween(a1.P,P1,w),look:a1.look,broom:a1.broom};};
 // the eye's own time runs slower and slower, down to a quarter of its speed
 const slow=f=>{const t=f-e;return t<=0?t:t-.75*t*t/(2*n);},at=f=>spline(TRACKS.cam.M,f),c1=at(e),c0=at(e-1),p1=S.pos(e),p0=S.pos(e-1);
 try{S.camAt=f=>{if(f<=e)return own.call(S,f);const t=slow(f),c=c1.map((v,i)=>v+(v-c0[i])*t*(1-.5*clamp(t/n)));return mkCam(camRot(F,c[0],c[1],rad(c[2])),[p1[0]+(p1[0]-p0[0])*t,S.H0,p1[1]+(p1[1]-p0[1])*t],F);};
  QOV={rider:{now:state(k+1),prev:state(k)}};const f=e+k+1,out=S.frame(f,f/FPS,j.a);finishFrame(out.rt,{...out.grade,tone:toneAt(e,j.a)},floor(f*7)%997,opt.target||null);}
 finally{S.camAt=own;QOV=null;}}
function drawQ(n,opt={}){const J=qTable(),j=J.find(x=>n<x.to)||J.at(-1),k=n-j.from;
 if(j.kind==='between')return paintPicture(opt.target,target=>drawBetween(j,k,{...opt,target}));
 if(j.kind==='tail')return paintPicture(opt.target,target=>drawTail(j,k,{...opt,target}));
 const f=j.begin+k,S=SCENES.A;if(!S.ready){S.init(QUAL);S.ready=true;}
 const own=S.cam,far=SKYFAR.A,now=qEase(j,k),prev=k?qEase(j,k-1):qRel(j.end),w=qRest(1,0,k,j.L);SKYFAR.A=qSkyFar(j,w);S.cam=qSkyCam(j);QOV={rider:{now,prev},gl:mix(1.8,1,w)};
 try{drawScene(f,opt);}finally{S.cam=own;SKYFAR.A=far;QOV=null;}}
