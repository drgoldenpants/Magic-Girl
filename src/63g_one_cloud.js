// ---------- the one flight, down from the closed floor of cloud to the city: ONE cloud from top to bottom (link S>E, V 3376-3488) ----------
// She sinks into a valley between two hills of the very floor she skimmed (38s_cloud_volume.js), the valley goes on down as a gorge through the cloud, and the gorge ends in the one torn opening of its underside, over the city.
// Hills, walls and underside are drawn by one program: the program of the floor, with its heads, its light and its colours. Below the skin the cloud is solid; what is open is the gorge along her way (carve). All of it stands still, she alone moves.
// It takes the place of 63e_head_mist.js, 63f_cloud_down.js and 63d_torn_deck.js: those were three more clouds, each with its own shape and light.
// Two worlds meet here: that of the sky (units; the floor stands in it) and that of the city (metres). Within the cloud both are one: M metres are a unit, Q turns the city into the sky, and at picture N1 of the flight she flies from the one way into the other with the same speed.
// FROM: from here on the gorge lies there as a small dark valley far ahead; N0: she turns down into it.
// n: picture of the flight (JNOW), x = n - NX: pictures from the change of scenes, as in 63d.
const ONEC={off:0,FROM:4118,N0:4174,N1:4194,NX:4264.5,X1:14,CITY:-46,M:30,
 // the city's axes in those of the sky, at n 4205
 Q:[.705,.396,.589,-.257,.916,-.310,-.662,.067,.747],
 turn(d){const q=this.Q;return[d[0]*q[0]+d[1]*q[3]+d[2]*q[6],d[0]*q[1]+d[1]*q[4]+d[2]*q[7],d[0]*q[2]+d[1]*q[5]+d[2]*q[8]];},
 on(n){return!this.off&&JOURNEY&&!(JX&&JX.peek)&&n>this.FROM&&n<this.NX+this.X1;},
 eye(x){return x<0?TORN.cam(x):CITY.view(CITY.E0+x-.5);},
 // her way through the cloud [x, y, z] in the world of the sky, every half picture
 way(){return this.w_||=(()=>{const H=HIGH,s=.5,O=TORN.way().O,N=[],V_=V,old=n=>{const p=this.aside0.call(H,n,H.at(HSPD.k(n),HSPD.dpE),0);return[p[0],-this.sink0.call(H,n),p[1]];},city=x=>V_.mul(this.turn(V_.sub(this.eye(x).pos,O)),1/this.M);
   const P=[old(this.N0)],v0=V_.sub(old(this.N0),old(this.N0-s)),E=this.NX+this.X1+4;let c=city(this.N0-this.NX);for(let n=this.N0;n<E;n+=s){const d=city(n+s-this.NX),w=sstep(this.N0,this.N1,n+s/2),a=n<4199?V_.sub(old(n+s),old(n)):v0;P.push(V_.add(P.at(-1),V_.add(V_.mul([a[0],v0[1]*(1-w),a[2]],1-w),V_.mul(V_.sub(d,c),w))));c=d;}
   const at=n=>{const u=clamp((n-this.N0)/s,0,P.length-1.001),i=floor(u);return V_.mix(P[i],P[i+1],u-i);},n1=4210;return{at,O:V_.sub(at(n1),city(n1-this.NX)),old};})();},
 at(n){return this.way().at(n);},
 // the gorge: how wide it is, by picture of her passage
 WIDE:[[4178,.10],[4183,.36],[4190,.66],[4197,.98],[4206,1.35],[4218,1.6],[4238,1.8],[4250,2.2],[4259,3.0],[4268,4.2],[4284,7]],
 // table of the gorge along -z: x, y of its line, half its width, how much its length stretches the height
 tab(){return this.t_||=(()=>{const n=160,w=this.way(),a=new Float32Array(n*4),z0=w.at(this.N0)[2],z1=w.at(this.NX+this.X1)[2],L=z0-z1;let m=this.N0;for(let i=0;i<n;i++){const z=z0-L*(i+.5)/n;while(m<this.NX+this.X1&&w.at(m)[2]>z)m+=.1;const p=w.at(m),q=w.at(m+1),W=this.WIDE;let j=0;while(j<W.length-2&&W[j+1][0]<m)j++;const e=clamp((m-W[j][0])/(W[j+1][0]-W[j][0]),0,1);
   a.set([p[0],p[1],mix(W[j][1],W[j+1][1],e),Math.hypot(q[0]-p[0],q[2]-p[2])/V.len(V.sub(q,p))],i*4);}
  const t=tex2D(n,1,gl.RGBA32F);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.FLOAT,a);return{t,u:[z0,1/L]};})();},
 G:`uniform sampler2D tWy;uniform vec4 uWy,uDn;uniform vec3 uFrom;uniform float uGr;
// Y: height in the world of the sky; hc: metres over the city's zero; tub: how far within the wall of the gorge (below 0: in the open)
float Y=0.,hc=0.,Kt=0.,deep=0.,low=0.;
vec3 bl(vec3 q){return textureLod(uBil,q,0.).rgb-BM;}
float carve(vec3 p){vec3 P=vec3(p.x+uOrg.x,p.y-uUp,p.z+uOrg.y);Y=P.y;hc=dot(P,uDn.xyz)+uDn.w;float u=(uWy.x-P.z)*uWy.y;vec4 w=textureLod(tWy,vec2(u,.5),0.);
 vec3 b=bl(RT1*P*.062+.4);vec2 k=vec2(P.x-w.x,(P.y-w.y)*w.w),o=b.xy*w.z*1.5;k+=o*smoothstep(.25,1.1,length(k)/w.z);   // the gorge winds and widens, only her line itself stays open
 float end=smoothstep(.62,.86,u);if(k.x<0.)k.x*=1.+.45*end;low=end*smoothstep(-.9,-4.,P.x-w.x);   // at her left the edge stands nearer and hangs lower: it stays in sight until she is well out of the cloud
 float up=smoothstep(.30,.0,u);k.y*=k.y>0.?mix(1.,.12,up):1.15;                                                          // at the beginning it is a valley, open to the sky
 tub=length(k)-w.z+9.*smoothstep(.02,.0,u);return tub;}
float bodyAll(vec3 p,float fp,bool fine){float c=carve(p),d=-9.,fo=.6;
 if(Y>-2.3){d=bodyT(p,fp,fine);fo=fold;Kt=K.x-uUp;}else Kt=Y>-3.2?mp(p.xz+uOrg).x-uUp:-.46;
 deep=max(smoothstep(-.50,-1.05,Y)*(1.-smoothstep(.30,1.1,c)),uGr*smoothstep(-.70,-1.15,Y));float e=max(Kt,mix(-6.,-1.25,uGr))-.80-Y;                                               // under the skin all is cloud
 e=min(e,(hc-86.+80.*low)*.036+bl(RT1*vec3(p.x+uOrg.x,Y,p.z+uOrg.y)*.05).y*2.2);                                              // down to its underside
 float g=min(e,c);bool own=g>d-.6||c<d+.6;if(g<-1.1&&d<-1.1)return max(min(d,c),g)+.45;
 if(own){vec3 q=RT1*vec3(p.x+uOrg.x,Y,p.z+uOrg.y),a=bl(q*.176+.13)*vec3(oct(1.42,fp),oct(.71,fp),oct(.355,fp));float r=dot(a,vec3(1.15,.80,.45)),f=.52+dot(a,vec3(.95,.95,.80));
  if(fine&&min(e,c)+r>-.25){vec4 t=textureLod(uBil,q.yzx*1.37+.57,0.);vec3 b=(t.rgb-BM)*vec3(oct(.182,fp),oct(.091,fp),oct(.046,fp));float w=clamp(.7+a.r*1.8+a.g*1.5,.25,1.4);r+=dot(b,vec3(.15,.075,.032))*w-(t.a-.42)*.06;f+=dot(b,vec3(.60,.48,.32))*w;}
  float s=min(e,c)+r*smoothstep(.02,.2,c+r+.4);s=max(d,e+min(r,.3));s=min(s,c+r);if(s==c+r||s>d)fo=f;d=s;}
 fold=clamp(fo,0.,1.15);return d;}
// light in the gorge: from above and behind, where she came from; the deeper, the darker and bluer; from below the glow of the city
vec3 inside(vec3 p,float s,float sf,float fp,float f0,float a){float e=max(.055,fp*1.2),y=Y,h=hc;vec3 l=normalize(uFrom);
 float s1=body(p+l*e,fp,true),s2=body(p+l*e*3.,fp*1.6,false),s3=body(p+l*e*9.,fp*3.,false),s4=body(p+l*1.3,.2,false),b1=body(p-vec3(0.,.35,0.),.1,false),b2=body(p-vec3(0.,1.2,0.),.2,false);
 float od=(clamp(s1/sf,0.,1.)*1.6+clamp(s2/sf,0.,1.)*3.)*e*5.+clamp(s3/.4,0.,1.)*.9+clamp(s4/.5,0.,1.)*1.3,lean=clamp((s-s1)/e*.5+(s-s2)/(e*3.)*.5,-1.,1.);
 float dn=clamp((-.6-y)*.125,0.,1.),li=exp(-dn*.92);
 f0=mix(f0,.62,.35);float top=clamp(lean*.55+.45,0.,1.);vec3 c=glow(od*.85+max(0.,.30-lean)*.9,f0,.18+.70*top,1.,0.,a)*mix(1.,mix(.62,1.38,smoothstep(.15,.85,top)),smoothstep(0.,.35,dn));c*=mix(vec3(1.),vec3(.52,.64,1.16),smoothstep(0.,.6,dn))*li;
 float od2=clamp(b1/.3,0.,1.)*1.2+clamp(b2/.5,0.,1.)*1.6;c+=vec3(.36,.155,.17)*(smoothstep(230.,70.,h)+1.9*smoothstep(150.,50.,h))*exp(-od2)*mix(.5,1.15,f0);
 return c;}
`,
 // the floor's own program, with the cloud under it
 text(){let s=CLOUDV.sheet();const r=(a,b,all)=>{if(!s.includes(a))throw new Error('one cloud: '+a.slice(0,50));s=all?s.split(a).join(b):s.replace(a,()=>b);};
  const i=s.indexOf('void main(){vec3 d=camRay(uv);');if(i<0)throw new Error('one cloud: main');let g=s.slice(0,i),m=s.slice(i);const R=(a,b)=>{if(!m.includes(a))throw new Error('one cloud, main: '+a.slice(0,50));m=m.replace(a,()=>b);};
  g=g.replace('float body(vec3 p,float fp,bool fine){','float bodyT(vec3 p,float fp,bool fine){');if(!g.includes('bodyT'))throw new Error('one cloud: body');
  R('yb=-1.42+uUp','yb=-15.+uUp');
  R('float s=body(p,fp,T>.25);','float s=body(p,fp,T>.25);/* thin mist in the gorge: what is far in it pales */if(deep>0.&&s<.1&&tub<.1){float w=s<=0.?max(h*1.2,min(-s*.62,t*.22+.1)):h,n=bl(RT1*vec3(p.x+uOrg.x,Y,p.z+uOrg.y)*.21+.7).x,z=clamp((-.6-Y)*.125,0.,1.),al=1.-exp(-(.03+.42*smoothstep(-.02,.24,n))*smoothstep(-.6,-2.2,Y)*smoothstep(30.,110.,hc)*smoothstep(.15,1.6,t)*w);C+=T*al*((uSkyL*.62+uSunL*.13)*exp(-z*2.6)*mix(.7,1.25,smoothstep(0.,.3,n))+uSkyL*.05+vec3(.09,.04,.05)*smoothstep(210.,60.,hc)+vec3(.40,.17,.19)*smoothstep(125.,40.,hc));dd+=T*al*t;T*=1.-al;}');
  // down here a stride may end far behind the skin: more steps back to it, or the walls show rings
  R('for(int k=0;k<3;k++)','for(int k=0;k<(deep>0.||tub<1.?8:3);k++)');R('float gf=gF,f0=fold','float dq=deep;float gf=gF,f0=fold');R('float th=clamp((K.x-K.y)*1.1,0.,1.),sf=','float th=mix(clamp((K.x-K.y)*1.1,0.,1.),1.,deep),sf=');R('sf=max(mix(.34,.10,th*th),fp*1.6)','sf=max(mix(mix(.34,.10,th*th),.21,deep),fp*1.6)');R('*thick(t);','*mix(thick(t),1.,deep);');
  R('C+=T*al*c*mix(','if(dq>0.)c=mix(c,inside(p,s,sf,fp,f0,a),dq);C+=T*al*c*mix(');
  R('float hz=.90*','float hz=(1.-smoothstep(.4,1.4,uUp))*.90*');
  // near the gorge the heads keep their relief, however close she passes
  g=g.replace('*(on?mix(.66,1.,max(gV,gE)):1.)',x=>x+'*smoothstep(-1.,6.,max(tub,0.)*1.5)');if(!g.includes('max(tub,0.)'))throw new Error('one cloud: calm');R('gC*mix(.55*(1.-smoothstep(2.,10.,Lp))','smoothstep(-1.,6.,max(tub,0.)*1.5)*gC*mix(.55*(1.-smoothstep(2.,10.,Lp))');
  const sp=g.indexOf('// where a sheet runs out thin');if(sp<0)throw new Error('one cloud: thick');
  g=g.replace('vec4 K;float fold=.6;','float bodyAll(vec3 p,float fp,bool fine);float body(vec3 p,float fp,bool fine){return bodyAll(p,fp,fine);}\nfloat tub=9.;vec4 K;float fold=.6;');
  return g+this.G+m;},
 uni(n){const w=this.way(),t=this.tab(),q=this.Q,M=this.M,u=[q[3]*M,q[4]*M,q[5]*M];return{tWy:t.t,uWy:[...t.u,0,0],uDn:[...u,-V.dot(u,w.O)],uFrom:[-.12,.86,.50],uGr:sstep(4176,4188,n)};},
 // ---- laid over the town. uM: the lilac air the town lies in, uG: its glow through the mist
 L:G_DEC+`in vec2 uv;uniform sampler2D uC,uV,uL,uW,uB;uniform vec4 uM;uniform float uEv,uSh,uHas,uGl,uSo;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 dusk(vec3 b){float l=dot(b,vec3(.25,.6,.15));return mix(b,mix(b,vec3(l)*vec3(1.05,.92,1.25),.35)*vec3(.56,.40,.66),uEv);}
void main(){vec4 c=texture(uL,uv),v=texture(uW,uv);vec2 p=1.1/vec2(textureSize(uL,0));vec4 m=.25*(texture(uL,uv+p)+texture(uL,uv-p)+texture(uL,uv+vec2(p.x,-p.y))+texture(uL,uv+vec2(-p.x,p.y)));c+=clamp((c-m)*uSh,-.10,.10);c=vec4(clamp(c.rgb,vec3(0.),vec3(max(c.a,0.))),clamp(c.a,0.,1.));
 /* the cloud she leaves is close and flies past: its edge against the town is mist, not a cut. The edge only: whole cloud and open sky stay as they are */
 if(uSo>0.){vec4 b=vec4(0.);float ws=0.,ph=6.28318*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),as=float(textureSize(uL,0).x)/float(textureSize(uL,0).y);for(int i=0;i<40;i++){float r=sqrt((float(i)+.5)/40.),a=float(i)*2.39996+ph,w=1.-.75*r*r;vec4 q=texture(uL,uv+uSo*r*vec2(cos(a)/as,sin(a)));b+=vec4(clamp(q.rgb,vec3(0.),vec3(max(q.a,0.))),clamp(q.a,0.,1.))*w;ws+=w;}b/=ws;c=mix(c,b,smoothstep(.0,.30,4.*b.a*(1.-b.a)));}
 if(uHas>1.5&&c.a<.002)discard;
 vec3 t=mix(texture(uC,uv).rgb,uM.rgb,uM.a)*min(uHas,1.),l=min(t,vec3(3.9)),b=dec(enc(l)*(1.-c.a)+c.rgb)+(t-l)*(1.-c.a);float T=1.-c.a,g=max(pow(T,.42)-.05,0.)/.95;
 b=mix(b,dusk(b),smoothstep(0.,.5,c.a))+texture(uB,uv).rgb*vec3(1.35,.86,.92)*max(g-T,0.)*1.9*min(uHas,1.)+(vec3(.24,.075,.13)+min(texture(uB,uv).rgb*vec3(7.,4.,4.6),vec3(.55,.30,.30)))*uGl*T*(.55+.45*T)+max(texture(uC,uv).rgb-.10,vec3(0.))*vec3(1.5,1.1,.9)*uGl*T;oC=vec4(b,1.);vec3 w=texture(uV,uv).xyz;oV=vec4(w.xy*(1.-c.a),mix(w.z,v.z*30.,c.a),1.);/* the cloud has its smear already */}`,
 rt(k,a,b,n,o={}){const r=this[k]||=new RT(a,b,n,o);if(r.w!==a||r.h!==b)r.alloc(a,b);return r;},
 // the cloud alone, by the hand that draws the sky, but with nothing else in it
 cloud(n,cam,pc){const H=HIGH,o={env:H.env,near:HSPD.near,smoke:HSPD.smoke,lay:H.lay,frag:H.frag},no={use(){(ONEC.pn||=new Prog('onenone','out vec4 o;void main(){o=vec4(0.);}')).use({});}};
  try{H.env=no;HSPD.near=()=>{};HSPD.smoke=()=>{};this.bare=1;H.draw(this.rt('sky',W,H_(),2,{depth:true}),cam,pc,n,n/24);}finally{this.bare=0;H.env=o.env;HSPD.near=o.near;HSPD.smoke=o.smoke;}return{c:H.rD,v:H.rC};},
 lay(n,x,q,town,mist){const g=gl;let a=null;g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.disable(g.BLEND);
  if(town){const p=TORN.p2||=new Prog('tornb',FS_TORNB),b=this.rt('g1',W>>3,H_()>>3,1);a=this.rt('g0',W>>3,H_()>>3,1);a.bind();fsq(p,{uC:town.tex[0],uD:[2/W,2/H_()],uK:0});b.bind();fsq(p,{uC:a.tex[0],uD:[1.4/a.w,0],uK:1});a.bind();fsq(p,{uC:b.tex[0],uD:[0,1.4/a.h],uK:1});}
  POST.env.bind();fsq(this.pl||=new Prog('onelay',this.L),{uC:town?town.tex[0]:POST.black,uV:town?town.tex[1]:POST.black,uB:a?a.tex[0]:POST.black,uL:q.c.tex[0],uW:q.v.tex[1],uM:[...V.mix(GAP.SH,[.34,.13,.20],clamp((mist-.4)/.6)),mist],uEv:HIGH.evening(n),uSh:SKYK.sh*.45,uSo:.075*sstep(4236,4258,n),uGl:town&&x<0?1-sstep(-41,-22,x):0/* first a glow, then the lights */,uHas:x>=0?2:town?1:0});},
 // before the change of scenes: from CITY on the town lies under the cloud
 before(l){const x=l.x,n=x+this.NX,E=SCENES.E;if(x<this.CITY)return;const cam=TORN.cam(x),pc=TORN.cam(x-.36);E.targets();const f=CITY.E0+x-.5;E.mr.bind([0,0,0,1]);E.world(f,E.mirror(cam),E.mirror(pc),'mirror');E.rt.bind([0,0,0,1]);E.world(f,cam,pc,'main',E.mr.tex[0]);E.rt.resolve();
  this.lay(n,x,this.cloud(n,cam,pc),E.rt,GAP.mist(x)+(1-GAP.mist(x))*(1-sstep(this.CITY,this.CITY+7,x)));},
 after(f){const x=f-CITY.E0+.5,n=x+this.NX;if(x>this.X1)return;const c=CITY.view(f);this.lay(n,x,this.cloud(n,c,c),SCENES.E.rt,GAP.mist(x-.5));}};
const H_=()=>H;
// ---- hooks
{const H0=HIGH,own=H0.draw,sink=H0.sink,aside=H0.aside,cam=H0.cam,brake=HSPD.brake,one=CLOUDV.one,O=ONEC;O.sink0=sink;O.aside0=aside;
 const live=n=>O.in_&&O.on(n)||O.bare;   // only while the sky itself is drawn; she and her light keep the old eye
 H0.sink=function(n,...r){return live(n)&&n>O.N0?-O.at(n)[1]:sink.call(this,n,...r);};
 H0.aside=function(n,o,dt){if(!live(n)||n<=O.N0)return aside.call(this,n,o,dt);const m=dt?n-HSHORT.rate(min(n,4260)):n;if(m<=O.N0)return aside.call(this,n,o,dt);const p=O.at(m);return[p[0],p[2],...o.slice(2)];};
 H0.cam=function(c,n){const r=cam.call(this,c,n);if(!live(O.in_||n))return r;const m=O.in_,w=O.bare?1:glide5(4196,4212,m);if(w<=0)return r;const e=O.eye(m-O.NX-(c===O.c0?0:.36)),q=O.Q,R=[0,4,8].flatMap(i=>[...O.turn(e.w.slice(i,i+3)),0]);
  const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const z=mkCam(unquat(slerp(quat([...r.w.slice(0,12),0,0,0,1]),quat([...R,0,0,0,1]),w),[0,0,0]),[0,0,0],mix(r.F,e.F,w),.02,400);[CAMX,CAMO,SWING]=keep;return z;};
 HSPD.brake=function(n){return brake.call(this,n)||live(n)&&n>4200;};
 CLOUDV.one=function(n){if(!live(n)||n<=O.N0)return one.call(this,n);const r=one.call(this,min(n,this.ON[1])),a=H0.aside(n,[0,0,0],0),b=H0.aside(n,HSPD.before(n),-1);return{...r,uShift:[a[0]-b[0],a[1]-b[1]],uDri:[0,0,0]};};
 H0.draw=function(rt,c,p,n,...r){if(!O.on(n)&&!O.bare||!ABCLOUD.bil)return own.call(this,rt,c,p,n,...r);if(!this.ready)this.init();if(!CLOUDV.pb)CLOUDV.init();const pb=CLOUDV.pb,pr=O.p||=new Prog('onecloud',O.text());O.way();O.tab();O.in_=n;O.c0=c;CLOUDV.pb={use(u){pr.use({...u,...O.uni(n)});}};const A=this.A,bl=A.cbl;A.cbl={use(u){bl.use({...u,uK:u.uK*(1-.45*sstep(4178,4190,n))});}};   // a shorter shutter between the walls: they are close
  try{return own.call(this,rt,c,p,n,...r);}finally{O.in_=0;CLOUDV.pb=pb;A.cbl=bl;}};
 const bf=TORN.before,af=TORN.after,fr=TORN.front;TORN.before=function(){const l=!O.off&&JX&&!JX.peek&&JX.seen.find(q=>q.L.type==='gap');if(l&&l.x>=O.N0-O.NX&&l.x<0){if(l.x>=O.CITY)O.before(l);return;}return bf.call(this);};
 TORN.after=function(f,cam){if(O.off||!JOURNEY||JX&&JX.peek||f>=CITY.E0+142)return af.call(this,f,cam);GAP.veil(GAP.SH,GAP.mist(f-CITY.E0));O.after(f);};
 TORN.front=function(x){return O.off?fr.call(this,x):null;};const hi=TORN.hides;TORN.hides=function(){return O.off?hi.call(this):(l=>!!l&&l.x>=O.CITY&&l.x<0)(JX&&!JX.peek&&JX.seen.find(q=>q.L.type==='gap'));};}
