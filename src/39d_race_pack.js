// ---------- the field (the one flight only): after the start the cars of the grid come up from behind, storm past her and the red car on both sides and stay in sight ahead of her as a train of red lamps.
// Every car is a function of the picture number: so many metres ahead of her camera, so many metres from the axis of the road. They pull out, tuck in behind each other, steer, lean and squat ----------
// a row: number of the car (RLIV, 21a_race_livery.js), picture in which its rear axle is beside her camera, metres it gains a picture at that moment, metres ahead at which it settles, [picture, metres right of the axis of the road] ...
const PACKROWS=[
 [2,5240,.56,78,[[5230,-5.3],[5250,-5.0],[5264,-4.2],[5282,-2.5],[5300,-1.5],[5330,.5],[5372,.2],[5410,.7],[5452,1.6],[5500,2.6],[5560,2.5]]],
 [3,5270,.52,64,[[5262,3.0],[5290,3.1],[5312,2.3],[5334,1.0],[5356,.9],[5390,2.5],[5430,2.2],[5470,2.6],[5520,3.2],[5570,2.8]]],
 [5,5284,.52,53,[[5268,-4.75],[5286,-4.65],[5300,-3.85],[5316,-2.7],[5340,-1.9],[5372,-1.5],[5402,-1.6],[5436,-1.0],[5470,.2],[5520,.8],[5570,1.0]]],
 [1,5316,.50,43,[[5308,3.6],[5336,3.7],[5364,4.0],[5392,4.9],[5424,3.9],[5460,3.8],[5500,4.4],[5570,4.3]]],
 [8,5346,.47,33,[[5330,6.6],[5356,6.4],[5376,5.9],[5396,5.4],[5418,3.2],[5444,1.0],[5470,1.1],[5510,1.6],[5570,1.6]]],
 [6,5408,.44,24,[[5390,-2.6],[5408,-2.5],[5428,-1.7],[5456,-.7],[5490,-.9],[5530,-.2],[5570,-.2]]],
 [10,5440,.40,15.5,[[5414,-1.6],[5440,-1.35],[5460,-.9],[5486,.3],[5520,1.2],[5570,1.4]]]];
const PACK={blur:.8,   // so much longer than in the short film is the blur of what rushes past

 // metres ahead of her camera, metres across, both at picture n (may be a fraction)
 ahead(q,n){const[,n0,v,D]=q,e=n-n0;return e<0?v*e:D*(1-exp(-e*v/D));},
 across(q,n){const K=q[4],a=K[0],b=K[K.length-1];return n<=a[0]?a[1]:n>=b[0]?b[1]:spline(K,n)[0];},
 // place on the track at picture n: [x, metres along it, heading, speed in metres a picture, sideways push]
 at(q,n){const s=n=>LAP.run(n-4453)+this.ahead(q,n),x=n=>this.across(q,n),v=(s(n+.5)-s(n-.5)),dx=(x(n+1)-x(n-1))/2,ax=x(n+3)-2*x(n)+x(n-3);return[x(n),s(n),Math.atan2(dx,v)*1.35,v,ax/9];},
 // matrix of a car in the world of the track; lane: where her camera is
 mat(q,n,lane,i){const[x,w,h,v,p]=this.at(q,n),b=.004*sin(w*.83+i*2)+.003*sin(w*2.1+i);return M.mul(M.tr(x-lane,b,-w),M.mul(M.ry(-h),M.rz(clamp(p*1.4,-.02,.02)+.0025*sin(w*.61+i)+(LAP.now?LAP.lean(w):0))));},
 list(n,lane,plane){return PACKROWS.map((q,i)=>{const a=this.ahead(q,n);return{q,i,a};}).filter(o=>o.a>-1&&o.a<190).sort((a,b)=>b.a-a.a);},
 disc:n=>sstep(5368,5392,n)*(1-sstep(5412,5470,n)),
 // the red car: what shines in its paint of the others, its brakes, its steering
 red(car,f){const n=f+4453,z=-car.m[14],x=car.m[12]+(LAP.now?LAP.now.lane:spline(LANE,f)[0]),L=PACKROWS.map(q=>{const p=this.at(q,n);return[p[0],p[1],q[0]];}).sort((a,b)=>Math.hypot(a[0]-x,a[1]-z-0)-Math.hypot(b[0]-x,b[1]-z)).slice(0,2),k=spline(CARK,f),g=f<784.6?f+.5:f-.5,r=SCENES.F.rig(f),r0=SCENES.F.rig(g);
  return{...car,way:[r.S+r.k[0],r.k[1]+r.lane,abs(r.S+r.k[0]-r0.S-r0.k[0])*2],no:0,disc:LAP.now?LAP.disc(this.disc(n),LAP.now.S+4):this.disc(n),squat:LAP.now?LAP.squat(LAP.now.S+4)-.4*LAP.ends(LAP.now.j):0,steer:.05*sin(f*.19)+(LAP.now?LAP.steer(LAP.now.S+4):0),near:L.flatMap(p=>[p[0],.45,p[1]+1.6,1]),nearC:L.flatMap(p=>D(...RLIV.cars[p[2]][0]))};},
 draw(F,cc,pc,A,B,f,t){this.sh=0;const n=f+4453,L=this.list(n);if(JX&&JX.peek)return;const E=SCENES.E,P=POST,nb=B.f+4453;E.targets();if(LAP.now)LAP.harbour(cc,pc,A,B,f);else HARB.draw(cc,pc,A,B,f);if(!L.length&&!RSIDE.on(A.S))return;
  // shade under them, first of all
  P.env.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const U=GRID.uni(cc,pc,t,9,{off:[-A.lane,0,0],poff:[-B.lane,0,0],hz:0});
  for(const o of L){const p=this.at(o.q,n),r=this.at(o.q,nb);GRID.pr.use({...U,...LAP.now?LAP.under(cc,pc,p[1]):{},uPass:1,uOff:[p[0]-A.lane,-.03,-p[1]],uPOff:[r[0]-B.lane,-.03,-r[1]]});GRID.shq.draw();}
  gl.disable(gl.BLEND);
  E.rt.bind([0,0,0,0]);HARB.under(cc);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);RSIDE.draw(cc,pc,A,B,t);const into=()=>{E.rt.resolve();P.env.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(P.packp||=new Prog('packin',FS_PACKIN),{uC:E.rt.tex[0],uV:E.rt.tex[1]});gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);};
  const sh=LAP.crisp(n);if(sh>0){this.sh=sh;/* the cars by themselves, with the depth of all the rest */into();E.rt.bind();gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}
  for(const o of L){const m=this.mat(o.q,n,A.lane,o.i),pm=this.mat(o.q,nb,B.lane,o.i),d=Math.hypot(m[12]-cc.pos[0],m[13]-cc.pos[1],m[14]-cc.pos[2]),px=H*cc.F/2/d,lod=px>150?0:px>60?1:px>22?2:3,p=this.at(o.q,n);
   const others=PACKROWS.filter(q=>q!==o.q).map(q=>{const u=this.at(q,n);return[u[0],u[1],q[0]];}).concat([[A.lane+A.k[1],A.S+A.k[0],0]]).sort((a,b)=>Math.hypot(a[0]-p[0],a[1]-p[1])-Math.hypot(b[0]-p[0],b[1]-p[1])).slice(0,2);
   const V_=LAP.now&&LAP.T(p[1]),it_={m,way:[p[1],p[0],p[3]],pm:V_?M.mul(M.mul(M.invRigid(V_),LAP.T(this.at(o.q,nb)[1])),pm):pm,no:o.q[0],livery:o.q[0],disc:LAP.now?LAP.disc(this.disc(LAP.n(LAP.now.j)-o.a*.25),p[1]):this.disc(n-o.a*.25),steer:p[4]*2.2+(V_?LAP.steer(p[1]):0),squat:LAP.now?LAP.squat(p[1]):.4,near:others.flatMap(u=>[u[0],.45,u[1]+1.6,1]),nearC:others.flatMap(u=>D(...RLIV.cars[u[2]][0]))};RCAR.draw(GRID.lod[lod],it_,V_?LAP.cam(cc,V_):cc,V_?LAP.cam(pc,V_):pc,this.light(F,A,m),t,A.lane,1);RIDE.note(it_,V_,cc.pos);}
  E.rt.resolve();P.env.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(P.packp||=new Prog('packin',FS_PACKIN),{uC:E.rt.tex[0],uV:E.rt.tex[1]});gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);},
 // the lamps round a car: those of the red car, looked up at its own place
 light(F,A,m){const B={...A,S:-m[14],k:[0,m[12],...A.k.slice(2)]},no=[0,[0,1,0]],L=F.carLight(B,[M.id(),M.id()],no,no);L.u.uKs=[0,0];L.u.uDrop=0;return L;},
 // their rear lamps in the damp air
 glow(rt,cc,A,f,dep){const n=f+4453,a=RSIDE.glow(cc,A);for(const o of this.list(n)){const m=this.mat(o.q,n,A.lane,o.i),p=M.pt(m,CARD.lamp);RSPRAY.push(a,q=>{const r=this.at(o.q,n-q);return[r[0]-A.lane,r[1]];},[cc.pos[0],cc.pos[1],-cc.pos[2]],o.i,LAP.now?1+.7*LAP.ends(LAP.now.j):1);RFLAME.push(a,m,o.q[0],n,sstep(5,12,Math.hypot(m[12]-cc.pos[0],m[14]-cc.pos[2])));a.push(p[0],p[1],p[2]+.12,.80,1.15,.10,.018,0);for(const s of[-1,1]){const q=M.pt(m,[s*CARD.strip[0],CARD.strip[1],CARD.strip[2]+.08]);a.push(...q,.38,.8,.07,.012,0);}}
  if(LAP.now)LAP.jets(a,cc,A,f);LAP.bend(a);if(!a.length)return;rt.bind();gl.disable(gl.DEPTH_TEST);blendAdd();GRID.pg.use({uHard:0,uEye:cc.pos,uVP:cc.vp,uOff:[0,0,0],uAsp:ASP,uF:cc.F,uDep:dep});gl.bindVertexArray(GRID.gv);gl.bindBuffer(gl.ARRAY_BUFFER,GRID.gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,a.length/8);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};
const FS_PACKIN=`in vec2 uv;uniform sampler2D uC,uV;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){oC=texture(uC,uv);oV=texture(uV,uv);if(oC.a<=0.)discard;}`;
