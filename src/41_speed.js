// ---------- speed: how fast she flies, and everything the air does because of it ----------
// SPEED[shot]: [frame, speed]; 1 = about 45 m/s. All of it is a pure function of the frame.
const SPEED={A:[[0,.62],[60,.75],[102,.9]],B:[[102,.95],[130,1.1],[165,1.15],[208,1]],C:[[208,.75],[300,.85],[408,.95]],D:[[409,.8],[470,.9],[518,.6],[545,.85],[580,1.15],[620,1.4],[655,1.5],[690,1.4],[784,1.25]],F:[[784,1.15],[900,1.3],[1000,1.3],[1078,1.2]],G:[[1079,.7],[1130,.75],[1230,.9],[1300,1.15],[1371,1]],
 H:[[2000,.7],[2112,.8],[2140,1.25],[2182,1.35],[2208,1.1]],I:[[2208,1.05],[2300,1.2],[2360,1.25],[2407,1.1]],J:[[2407,1],[2460,1.05],[2513,1.1]],K:[[2513,.85],[2680,1],[2821,.95]],L:[[2821,.95],[2940,1.15],[3071,1.05]],M:[[3071,.7],[3150,.85],[3227,.95]],N:[[3227,1.15],[3290,1.3],[3373,1.2]]};
SPEED.T=[[7500,0],[7704,0],[7712,1.6],[7730,2.4],[7800,2.2],[7860,1.8]];   // she stands, floats up, then the blast
SPEED.S=[[5000,1.1],[5060,.95],[5240,1],[5430,1],[5480,1.4]];SPEED.coast=[[COASTP.a,1.374],[COASTP.a+34,1.25],[6954,1.1],[7124,1.05],[7204,1.45]];   // a curve of its own: rows added to D would bend D's last stretch in the film with cuts
SPEED.E=[[3840,1],[3900,1.35],[3970,1.1],[4040,.4],[4090,.04],[4195,.04],[4235,.3],[4300,.4],[4390,.12],[4460,.12],[4520,.35],[4580,.15],[4655,.15],[4720,1],[4800,1.3]];
SPEED.V=[[8200,1.1],[8240,1.3],[8276,1.4],[8310,1.05],[8345,.6],[8380,.45],[8404,.75],[8420,.95]];
SPEED.Z=[[9000,.35],[9060,.35],[9200,0],[9480,0]];   // the landing: calm air
const speedAt=f=>spline(f>=9000?SPEED.Z:f>=8100?SPEED.V:f>=7400?SPEED.T:f>=6000?SPEED.coast:SPEED[shotAt(f)[0]],f)[0];
// what the air carries: light of the streaks, how many, opacity | light and opacity of the vapour trails | share of long wind threads
const AIRC={A:[[1.0,.86,1.05],150,.20,.10,.35],B:[[.80,.95,1.05],190,.24,.10,.25],C:[[1.1,.95,1.0],150,.20,.07,.25],D:[[.85,.98,1.1],200,.24,.12,.35],F:[[.75,.72,.95],240,.22,.09,.30],G:[[1.1,.88,.98],150,.20,.10,.35],H:[[.85,.80,1.08],170,.20,.10,.35],I:[[.95,1.0,1.05],210,.24,.10,.30],J:[[1.05,.86,1.02],190,.24,.10,.25],K:[[1.05,1.08,1.0],170,.22,.07,.25],L:[[.45,.85,1.15],210,.26,.07,.20],M:[[1.05,.74,.72],150,.20,.09,.30],N:[[.80,.86,1.1],240,.26,.11,.30]};
AIRC.E=[[.85,.85,1.05],170,.18,.08,.3];
AIRC.T=[[1.05,.92,.80],170,.20,.09,.3];
AIRC.V=AIRC.I;AIRC.Z=AIRC.E;
AIRC.S=[[.95,.95,1.05],170,.20,.09,.3];
// buffeting: the air shakes broom and rider (metres, radians), the camera that flies along gets a little of it
const buffet=f=>{const s=speedAt(f),a=.55*s*s*(.75+.45*noise1(f*.045+9)),n=(k,r)=>noise1(f*r*.38+k*37.7)*.8+noise1(f*r*.8+k*11.3)*.2;return{p:[.0045*n(1,.24)*a,.0075*n(2,.27)*a,.006*n(3,.12)*a],r:[.0055*n(4,.17)*a,.0085*n(5,.26)*a,.0140*n(6,.20)*a]};};
// how much of it is seen, fitted to the clips: they show speed by the blur of the surroundings alone, without lines in the air. streak: number of streaks, trail: vapour trails, rush: smear towards the rim, blur: extra motion blur
let AIRK={streak:0,trail:0,rush:.2,blur:0};
// the dive goes beyond the clip: the faster she falls, the more the air shows it
const AIRS={Z:f=>({streak:0,trail:0,rush:0,blur:0}),T:f=>{const k=sstep(7705,7716,f);return{streak:.6*k,trail:.9*k,wide:3.2,soft:.55,rush:.05+.6*k,blur:0};},D:f=>{const k=onCoast(f)?sstep(.55,1.75,1.603)*(1-COASTP.open(f)):sstep(.55,1.75,diveV(f));return{streak:.55*k,trail:.9*k,wide:3.2,soft:.55,rush:.2+.45*k,blur:0};}},airk=f=>{const k=shotAt(f)[0],j=JOURNEY&&AIRJ[k];return j?j(f):(AIRS[k]||(()=>AIRK))(f);};
// the one flight: every world shows its air. pal: what flies in it (light of a streak, share), for the rest AIRC. The near end of the city and the start of the race are quiet, she touches things there
// 1 at the two places where the city goes over into the race and back: there it has the air and the blur of the race
// the first pictures under the clouds: air, blur and the light on her go on as they were above them
const cityDown=f=>JOURNEY&&f<4300?1-sstep(CITY.E0,CITY.E0+44,f):0;
const cityEnds=f=>f<4811.5?sstep(4795,4810.5,f):1-sstep(4812.5,4842,f);
const AIRJ=(()=>{const a=(streak,trail,rush,pal,bit,fat,soft=.6)=>()=>({streak,trail,wide:3,soft,rush,blur:0,pal,bit,fat});   // bit, fat: length and width of what flies in it
 // the way through the city (f < 4811.5) has clear air: no streaks before the eye, no smear towards the rim, so that houses, ships and stands can be read to the edge; what is near, her hair, her dress and the trails at the broom show how fast she flies. Only its two ends have what the worlds beside it have
 const cityAir=a(1.8,1.2,.30,[[[1.9,1.25,.55],.34],[[1.7,.62,.95],.10],[[.55,1.15,1.5],.10]],.8,2.2,1.05);
 const raceAir=a(1.0,1,.30,[[[2.4,1.0,.25],.12],[[1.0,1.1,1.35],.12]],.7,2,.8);
 return{T:f=>({...AIRS.T(f),pal:null}),D:f=>{const a=AIRS.D(f);return{...a,rush:a.rush*(1-(ONEFLIGHT?.5:0)*sstep(540,558,f)*sstep(674,660,f)*(1+.6*sstep(634,648,f))),pal:null};},A:a(.55,.9,.30),B:a(.55,.9,.30),C:a(2.2,.7,.30,[[[1.5,.32,.42],.16],[[1.6,.95,1.15],.16],[[1.5,1.25,.40],.10],[[.55,.85,.22],.20]],.35,5.5,1.5),S:a(.55,1,.30),E:f=>{const q=cityDown(f);let o=cityAir(f);const k=cityEnds(f),r=f>4811.5?.09:.30;/* over the bay she and the water are calm: the town at the rim too */if(f>4811.5)o.rush=r;if(f<4811.5)o={...o,streak:0,rush:0,trail:.9};if(q)o={...o,pal:null,streak:.55*q,rush:.30*q,trail:mix(o.trail,1,q),soft:mix(o.soft,.6,q)};return k?{...o,streak:mix(o.streak,1,k),rush:mix(o.rush,r,k),trail:mix(o.trail,1,k),soft:mix(o.soft,.8,k),bit:mix(o.bit,.7,k),fat:mix(o.fat,2,k)}:o;},F:f=>({...raceAir(f),rush:.30-.21*sstep(1001,1023,f)}),G:a(.55,.9,.30),H:a(.5,.8,.28),I:a(.5,.8,.28),V:a(.5,.8,.28),J:a(.5,.8,.25),K:a(.5,.6,.22),L:a(.5,.7,.25),M:a(.5,.8,.25),N:a(.7,1,.35)};})();
// speed of the air for picture f in the one flight: in the city it is the way she really flies, a picture's metres against the 1.5 of speed 1
const airSpeed=f=>{if(!JOURNEY||shotAt(f)[0]!=='E')return speedAt(f);return mix(mix(cityWay(f),speedAt(5488),cityDown(f)),f<4811.5?1.15:1.22,cityEnds(f));},cityWay=f=>{const up=f>4811.5,a=max(up?4812:CITY.E0,f-3),b=min(up?4952:4810.9,f+3);return b<=a?0:clamp(V.len(V.sub(CITY.view(b).pos,CITY.view(a).pos))/(b-a)/1.5,0,2.6)*(up?1-.85*sstep(4880,4940,f):1);};
// length of the motion blur of the surroundings against what the scene asks for, per shot, fitted to the sharpness of the clips
const BLURK={V:.35,B:.4,F:.5,I:.35,J:.5,M:.7};
let AIRRUN=0;   // pictures the clock of the air is off f, where a world is drawn as one held picture (68h_climb.js)
let AIR=null;   // {f,cam,it}: set by drawObjects, used up by composite
class AirLayer{
 constructor(){const R=rng(4711);this.p=[];for(let i=0;i<900;i++)this.p.push([R(),R(),R(),R(),R(),R()]);
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);
  // a, b: screen position (pixels from the middle), half width in pixels, opacity at that end | light, 1 = both ends fade out
  this.prog=new Prog('air',`in vec2 vQ;flat in vec4 vC;flat in vec2 vD;out vec4 o;void main(){float a=exp(-vQ.y*vQ.y*4.)-.018,e=vQ.x;a*=mix(vD.x,vD.y,e)*mix(1.,smoothstep(0.,.35,e)*smoothstep(1.,.75,e),vC.a);o=vec4(vC.rgb,1.)*max(a,0.);}`,`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;layout(location=3)in vec4 aC;uniform vec2 uHalf;out vec2 vQ;flat out vec4 vC;flat out vec2 vD;
void main(){vec2 d=aB.xy-aA.xy;float l=length(d);d=l>.01?d/l:vec2(1.,0.);float t=aQ.x*.5+.5;vQ=vec2(t,aQ.y);vC=aC;vD=vec2(aA.w,aB.w);gl_Position=vec4((mix(aA.xy,aB.xy,t)+vec2(-d.y,d.x)*mix(aA.z,aB.z,t)*aQ.y)/uHalf,0.,1.);}`);
  // smear outwards from the point she flies towards; the middle, where she is, stays sharp
  this.rush=new Prog('rush',`in vec2 uv;uniform sampler2D uC;uniform vec3 uVan;uniform vec4 uR;uniform vec2 uRes;uniform int uN;out vec4 o;void main(){vec2 A=vec2(${ASP},1.),d=(uv-uVan.xy)*A;float l=length(d),r=length((uv-uR.xy)*A);float k=uVan.z*smoothstep(uR.z,uR.w,r)*min(l,.8);vec2 v=d/max(l,1e-4)*k/A;float n=length(v*uRes);if(n<.8){o=texture(uC,uv);return;}int m=int(clamp(n*.7,6.,float(uN)));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=vec4(0.);for(int i=0;i<m;i++){vec2 p=clamp(uv+v*((float(i)+(uN>40?.5:j))/float(m)-.5),.5/uRes,1.-.5/uRes);vec4 c=texture(uC,p);c.rgb=min(c.rgb,vec3(40.));s+=c;}o=s/float(m);}`);
  this.D=new Float32Array(12*2400);}
 // all pieces of this frame in view space: [far half, near half], split at her distance
<<<<<<< HEAD
 build(f,cam,it){const soft=!!LAY.now&&f<6000&&shotAt(f)[0]==='D',AIRK=airk(f),wd=AIRK.wide||1,sf=AIRK.soft||1,s=airSpeed(f),go=JOURNEY&&AIRK.pal!==undefined||JOURNEY&&AIRJ[shotAt(f)[0]]?Math.pow(TEMPO.rate,.8)*(AIRK.go||1):1,[C,N,al,tr,th]=AIRC[shotAt(f)[0]],m=M.mul(cam.view,it.m),z0=-M.pt(m,[0,.2,.3])[2],AIRJ_=JOURNEY&&AIRJ[shotAt(f)[0]],S=[[],[]],k=cam.F*H/2,min_=(JOURNEY&&shotAt(f)[0]==='I'?1.1:.55)*H/720;   // beside the dark train a thinner line would fall apart into dots
=======
 build(f,cam,it){const coast=onCoast(f)/* it goes on from the dive as it was there */,fa=coast?COASTP.back(f):f,soft=coast||!!LAY.now&&f<6000&&shotAt(f)[0]==='D',AIRK=airk(f),wd=AIRK.wide||1,sf=AIRK.soft||1,s=airSpeed(f),go=JOURNEY&&AIRK.pal!==undefined||JOURNEY&&AIRJ[shotAt(f)[0]]?Math.pow(TEMPO.rate,.8):1,[C,N,al,tr,th]=AIRC[shotAt(f)[0]],m=M.mul(cam.view,it.m),z0=-M.pt(m,[0,.2,.3])[2],AIRJ_=JOURNEY&&AIRJ[shotAt(f)[0]],S=[[],[]],k=cam.F*H/2,min_=(JOURNEY&&shotAt(f)[0]==='I'?1.1:.55)*H/720;   // beside the dark train a thinner line would fall apart into dots
>>>>>>> origin/claude/short-coast
  // clip at the near side, project, add
  const add=(a,b,wa,wb,ea,eb,c,cap,face=0)=>{const zn=.22;let A=a,B=b;if(-A[2]<zn&&-B[2]<zn)return;if(-A[2]<zn||-B[2]<zn){const t=(zn+A[2])/(A[2]-B[2]),q=V.mix(A,B,t);if(-A[2]<zn){A=q;ea=mix(ea,eb,t);}else{B=q;eb=mix(ea,eb,t);}}
   const za=-A[2],zb=-B[2],x=A[0]/za*k,y=A[1]/za*k,X=B[0]/zb*k,Y=B[1]/zb*k,lm=max(W,H)*.75;if((abs(x)>lm&&abs(X)>lm&&x*X>0)||(abs(y)>lm&&abs(Y)>lm&&y*Y>0))return;const ra=wa*k/za,rb=wb*k/zb,na=sstep(.25,1.1,za),nb=sstep(.25,1.1,zb),cl=H*(cap===0&&JOURNEY?.030:.012);
   S[(za+zb)/2>z0?0:1].push([x,y,clamp(ra,min_,cl),ea*na*min(1,ra/min_)*min(1,sqrt(cl/ra)),X,Y,clamp(rb,min_,cl),eb*nb*min(1,rb/min_)*min(1,sqrt(cl/rb)),...c,cap]);};
  // particles in her own space: they come from the front (-z), part around her and rush off behind. Speed per frame in metres
<<<<<<< HEAD
  const L=26,v=1.5,dist=(this.dist(f)+AIRRUN*s+(JOURNEY&&JNOW!=null?HSPD.more(JNOW):0))*v,n=Math.round(N*AIRK.streak*clamp(.45+.6*s,.4,1.25));
=======
  const L=26,v=1.5,dist=((coast?this.dist(COASTP.d)-this.dist(COASTP.a):0)+this.dist(f)+AIRRUN*s)*v,n=Math.round(N*AIRK.streak*clamp(.45+.6*s,.4,1.25));
>>>>>>> origin/claude/short-coast
  const at=(x,y,z)=>{const r=Math.hypot(x,y-.25)+1e-4,b=sstep(-1.0,-.1,z)*(1-.6*sstep(.9,4,z)),q=sqrt(r*r+.30*b)/r;return M.pt(m,[x*q,.25+(y-.25)*q,z]);};
  // beside the train a single streak right before the eye looked like a scratch on the picture: there only those further off are seen
  const eyeAir=!!AIRJ_&&shotAt(f)[0]==='I';
  for(let i=0;i<n;i++){const p=this.p[i],an=p[0]*TAU,rr=.35+6.5*Math.pow(p[1],.75),x=cos(an)*rr,y=.25+sin(an)*rr,z0_=(p[2]*L+dist*(.88+.24*p[3]))%L,z=(z0_<0?z0_+L:z0_)-L*.62,thr=!AIRJ_&&!soft&&p[4]<th,len=v*s*go*(thr?1.7+1.6*p[5]:.62+.3*p[5]),e=al*sstep(-L*.62,-L*.62+5,z)*(1-sstep(L*.38-3,L*.38,z))*(thr?.42:.5+.9*p[5]*p[5])*min(1,s);
   const w=(thr?.0055:.0016+.0042*Math.pow(p[5],3))*(soft?3:1),dim=soft?.2:1;let c=C,g=AIRJ_?.72:1,b=1;if(AIRK.pal){let u=(p[3]*7.13+p[5]*3.7)%1;for(const[q,h]of AIRK.pal){if(u<h){c=q;g=AIRK.bit||.7;b=AIRK.fat||1.5;break;}u-=h;}}const P=at(x,y,z),Q=at(x,y,z-len*g),nr=eyeAir?(q=>sstep(2.4,5.5,-q[2])):()=>1;add(P,Q,w*wd*b,w*wd*.7*b,e*sf*dim*nr(P),e*sf*.6*dim*nr(Q),c,1);}
  // vapour trails: air torn off at the edges of the broom, the elbows and the shoes; it swings more the further it is behind her
  const sg=26,tl=2.6+2.4*s,ta=tr*AIRK.trail*sstep(.5,1.1,s)*(soft?.3:1),jt=JOURNEY&&AIRJ[shotAt(f)[0]],bw=jt?.085:soft?.075:.016,be=(u,q,j)=>jt?(1-.62*sstep(.05,.45,u))*clamp(.55+1.1*noise1(q*1.9+j*5.3)):1;[[.13,.02,1.25,1],[-.13,.05,1.22,.9],[.02,.17,1.18,.8],[.23,.40,.12,.55],[-.23,.40,.12,.55],[.10,-.20,.75,.45],[-.10,-.18,.78,.45]].forEach(([x,y,z,g],j)=>{const on=clamp(.55+.75*noise1((fa+AIRRUN)*.05+j*13.1));if(on*g<.03)return;let a=null,ea=0;for(let i=0;i<=sg;i++){const u=i/sg,d=u*u*tl,q=fa+AIRRUN-d/v,tw=.03+.16*u,b=M.pt(m,[x*(1+.5*u)+tw*noise1(q*.55+j*7.7)+.05*u*sin(q*.9+j),y+tw*noise1(q*.5+j*3.1+50)+.05*u*cos(q*.9+j),z+d]),e=ta*g*on*sstep(0,.10,u)*Math.pow(1-u,1.4)*be(u,q,j);if(a)add(a,b,.004+bw*(u-1/sg),.004+bw*u,ea,e,C,0);a=b;ea=e;}});
  return S;}
 // distance flown since the start of the shot (in units of speed 1 per frame)
 dist(f){const c=this.dc||(this.dc={}),s=shotAt(f),j=JOURNEY&&s[0]==='E',k=s[0]+s[1]+(j?'j':'');/* the start belongs to the name: two shots share the letter D */if(!c[k]){const a=[0];const e=j?4951:s[2];for(let i=s[1];i<=e;i++)a.push(a[a.length-1]+airSpeed(min(i+.5,e-.01)));c[k]=a;}const x=max(0,f-s[1]),i=min(floor(x),c[k].length-2);return mix(c[k][i],c[k][i+1],x-i);}
 draw(S,rt){if(!S.length)return;const n=min(S.length,2400);for(let i=0;i<n;i++)this.D.set(S[i],i*12);rt.bind();gl.disable(gl.DEPTH_TEST);blendPre();this.prog.use({uHalf:[W/2,H/2]});gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,this.D.subarray(0,n*12),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.bindVertexArray(null);gl.disable(gl.BLEND);}
 // picture of the surroundings, smeared by the flight
 smear(cur,nxt,f,cam,it){const AIRK=airk(f),s=airSpeed(f),d=V.norm(M.dir(cam.view,M.dir(it.m,[0,0,-1]))),zz=(d[2]<0?-1:1)*max(abs(d[2]),.12),g=[.5+d[0]/-zz*cam.F/ASP*.5,.5+d[1]/-zz*cam.F*.5],p=M.pt(cam.view,M.pt(it.m,[0,.25,.2])),c=[clamp(.5+p[0]/-p[2]*cam.F/ASP*.5,.25,.75),clamp(.5+p[1]/-p[2]*cam.F*.5,.25,.75)],k=.085*AIRK.rush*s*s*mix(.45,1,sstep(.2,.7,abs(d[2])));nxt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.rush,{uC:cur.tex[0],uVan:[clamp(g[0],-4,5),clamp(g[1],-4,5),k],uR:[...c,.30,1.05],uRes:[W,H],uN:FINE?72:22});}
}
