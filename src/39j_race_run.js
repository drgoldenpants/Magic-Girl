// ---------- the race is already running when she sees it from high above (the one flight only): twenty cars at full speed on the straight along the sea, no start, no red lights ----------
// n: picture of the film's own count (city + 425, track + 4453). A car is so many metres ahead of the eye as it flies in the race scene, laid backwards at even speed into the city; so nothing changes for any car where the two worlds meet.
//  - the red car and the seven of PACKROWS (39d_race_pack.js) stay where they are from 5237 on. Before that they keep a little behind her instead of falling far back.
//  - the other twelve are ahead: stretched over three hundred metres when she sees them first, closing up as they brake; two of them stay at her side while she comes down between them, then all of them draw away and stay ahead as a chain of lamps
// a row: number of the car (RLIV, 21a_race_livery.js), [picture, metres ahead of the eye] ..., [picture, metres right of the axis of the road] ...
const RUNROWS=[
 [17,[[5060,34],[5110,25],[5160,15],[5205,9.6],[5237,9],[5270,18],[5320,45],[5400,92],[5532,158]],[[5060,2.4],[5130,1.0],[5190,1.3],[5237,1.5],[5290,2.4],[5360,1.0],[5532,1.6]]],
 [4,[[5060,60],[5110,44],[5160,26],[5205,15.5],[5237,13.5],[5270,24],[5320,53],[5400,104],[5532,176]],[[5060,-3.2],[5130,-4.4],[5190,-4.7],[5237,-4.6],[5290,-2.6],[5360,.4],[5532,.2]]],
 [13,[[5060,43],[5110,40],[5160,33],[5205,26],[5237,25],[5270,36],[5320,66],[5400,118],[5532,196]],[[5060,-3.4],[5085,-1.0],[5120,2.6],[5190,3.3],[5237,3.1],[5300,2.8],[5532,2.2]]],
 [16,[[5060,82],[5110,64],[5160,45],[5205,36],[5237,35],[5270,46],[5320,77],[5400,130],[5532,212]],[[5060,-1.6],[5130,-2.6],[5190,-2.0],[5237,-1.8],[5300,-.6],[5532,.6]]],
 [15,[[5060,80],[5110,71],[5160,57],[5205,48],[5237,47],[5270,59],[5320,91],[5400,146],[5532,232]],[[5060,.8],[5130,2.2],[5190,1.4],[5237,1.0],[5300,1.8],[5532,1.6]]],
 [11,[[5060,98],[5110,84],[5160,70],[5205,63],[5237,61],[5270,73],[5320,106],[5400,162],[5532,252]],[[5060,-3.6],[5130,-3.0],[5237,-3.2],[5300,-1.4],[5532,.2]]],
 [19,[[5060,126],[5110,107],[5160,89],[5205,80],[5237,77],[5270,89],[5320,123],[5400,180],[5532,274]],[[5060,1.8],[5130,2.8],[5237,2.4],[5300,1.2],[5532,2.0]]],
 [14,[[5060,145],[5110,126],[5160,106],[5205,98],[5237,95],[5270,108],[5320,143],[5400,201],[5532,298]],[[5060,1.4],[5085,-.6],[5130,-1.2],[5237,-1.0],[5300,-.2],[5532,.6]]],
 [7,[[5060,164],[5110,146],[5160,129],[5205,121],[5237,117],[5270,130],[5320,166],[5400,225],[5532,324]],[[5060,3.4],[5237,3.4],[5300,2.2],[5532,1.6]]],
 [9,[[5060,204],[5110,180],[5160,159],[5205,149],[5237,144],[5270,158],[5320,195],[5400,255],[5532,356]],[[5060,-2.2],[5237,-2.6],[5300,-1.2],[5532,.2]]],
 [18,[[5060,246],[5110,220],[5160,196],[5205,184],[5237,178],[5270,192],[5320,230],[5400,291],[5532,394]],[[5060,.6],[5237,1.2],[5532,1.6]]],
 [12,[[5060,292],[5110,265],[5160,238],[5205,225],[5237,218],[5270,233],[5320,272],[5400,335],[5532,440]],[[5060,-.8],[5237,-.6],[5532,.8]]]].map(q=>{q.run=1;return q;});
const RUN=(()=>{const N0=5237,ahead0=PACK.ahead,across0=PACK.across,list0=PACK.list,key=(K,n)=>n<=K[0][0]?K[0][1]+(n-K[0][0])*(K[1][1]-K[0][1])/(K[1][0]-K[0][0]):spline(K,min(n,K[K.length-1][0]))[0];
 // before the worlds meet: as fast as there at first, then ever more evenly with her
 const back=(a,v,n,T=20)=>a-v*T*(1-exp((n-N0)/T));
 PACK.ahead=function(q,n){return q.run?key(q[1],n):n<N0?back(ahead0.call(this,q,N0),q[2],n,q[2]<.41?40:20):ahead0.call(this,q,n);};
 PACK.across=function(q,n){return q.run?(n<=q[2][0][0]?q[2][0][1]:key(q[2],n)):across0.call(this,q,n);};
 PACK.list=function(n,...a){return list0.call(this,n,...a).concat(RUNROWS.map((q,i)=>({q,i:i+7,a:this.ahead(q,n)})).filter(o=>o.a>-1&&o.a<600)).sort((a,b)=>b.a-a.a);};
 // the red car, as SCENES.F has it (JCAR in 62_journey.js brings it up from behind)
 const RED=[0];RED.red=1;const redAt=n=>[1.6546,runS(n-4453)+back(-7.275,.46,n)];
 const all=()=>[RED,...PACKROWS,...RUNROWS];
 return{N0,all,S0:-680,   // where the straight begins (metres of the track)
  // from which metre on a car is there at picture n, with its light and its shadow. Up to 4928 the beginning of the straight can still be seen at the lower edge of the picture: no car may start inside the picture
  from(n){return this.S0+(n<4928?16:0);},

  at(q,n){if(!q.red)return PACK.at(q,n);const[x,s]=redAt(n);return[x,s,0,redAt(n+.5)[1]-redAt(n-.5)[1],0];},
  mat(q,n,i){if(!q.red)return PACK.mat(q,n,0,i);const p=redAt(n);return M.tr(p[0],0,-p[1]);},
  // how hard car q brakes at picture n
  brake(q,n){const s=k=>this.at(q,k)[1],a=(s(n+9)-2*s(n)+s(n-9))/81;return clamp(-a*55,0,1);},
  // camera of the city, counted in the metres of the track
  cam:c=>({...c,vp:M.mul(c.vp,M.tr(0,GRID.Y,GRID.ZC)),pos:V.sub(c.pos,[0,GRID.Y,GRID.ZC])}),
  // the masts stand all along the straight in the city as well
  light(m){const F=SCENES.F,A={...F.rig(784),lane:0},M1=m.slice();M1[14]=min(m[14],0);const L=PACK.light(F,A,M1),z=m[14]-1.4;const l=(this.lm||=(()=>{const q=GRID.lamps.map(p=>[p[0],GRID.HM,p[2]-GRID.ZC,.36]);for(const s of[-1,1]){const r=q.filter(p=>p[0]*s>0&&p[3]>.3).sort((a,b)=>a[2]-b[2]);for(let i=1;i<r.length;i++)q.push([r[i][0]*1.12,GRID.HM*.72,(r[i][2]+r[i-1][2])/2,.16]);}return q;})()).filter(p=>abs(p[2]-z)<100).sort((a,b)=>abs(a[2]-z)-abs(b[2]-z)).slice(0,NLM);return m[14]>45?{...L,lm:l}:L;},
  draw(cc,pc,t,n){RIDE.begin();if(!GRID.ti||!SCENES.F.sh)return;const c=this.cam(cc),p=this.cam(pc),R=RCAR.prog;RCAR.prog=this.pr||=new Prog('rcarE',FS_RCAR.replace('oC=vec4(max(col,0.),1.);','{vec3 u_=pow(clamp(max(col,0.)/20.,0.,1.),vec3(1./3.));oC=vec4(texture(uTi,vec2(u_.r,.5)).r,texture(uTi,vec2(u_.g,.5)).g,texture(uTi,vec2(u_.b,.5)).b,1.);}').replace('uniform vec3 uAl[27];','uniform sampler2D uTi;uniform vec3 uAl[27];'),VS_RCAR.replace('uniform float uDrop,','uniform float uBig,uDrop,').replace('uM*vec4(q,1.)','uM*vec4(q*uBig,1.)').replace('uPM*vec4(q0,1.)','uPM*vec4(q0*uBig,1.)'));
   const P=all().map(q=>({q,p:this.at(q,n)}));all().forEach((q,k)=>{const i=k-1,o=P[k].p;if(o[1]<this.from(n)||!GRID.seen(cc,[0,GRID.Y,0],o[0]-1.5,o[0]+1.5,GRID.ZC-o[1]-6,GRID.ZC-o[1]+1.5,1.3))return;const m=this.mat(q,n,i),pm=this.mat(q,n-.55,i),d=Math.hypot(m[12]-c.pos[0],m[13]-c.pos[1],m[14]-2-c.pos[2]),px=H*cc.F/2/d,L=this.light(m),near=P.filter(u=>u.q!==q).sort((a,b)=>Math.hypot(a.p[0]-o[0],a.p[1]-o[1])-Math.hypot(b.p[0]-o[0],b.p[1]-o[1])).slice(0,2);L.u.uTi=GRID.ti;/* from above the lamps shine full on the paint: less light, or cream turns white and violet pale */L.u.uLw=V.mul(L.u.uLw,1-.62*sstep(1.6,5,c.pos[1]));L.u.uBig=1+.6*sstep(55,170,d);   // seen from far above they are drawn a little larger, else they would be lost
   
    const it_={m,pm,way:[o[1],o[0],(o[1]-this.at(q,n-.5)[1])*2],no:q[0],livery:q[0],disc:0,steer:o[4]*2.2,squat:.4,near:near.flatMap(u=>[u.p[0],.45,u.p[1]+1.6,1]),nearC:near.flatMap(u=>D(...RLIV.cars[u.q[0]][0]))};RCAR.draw(GRID.lod[px>150?0:px>60?1:px>22?2:3],it_,c,p,L,t,0,1);if(c.pos[1]<4)RIDE.note(it_,0,c.pos);});RCAR.prog=R;},
  // lamps, brake lights, from above their drawn-out trails, spray of the damp road
  glow(cc,n,t){if(!GRID.ti||!SCENES.F.sh)return;const c=this.cam(cc),a=[],hi=sstep(2.5,14,c.pos[1]);all().forEach((q,k)=>{const o=this.at(q,n);if(o[1]<max(this.S0+8,this.from(n))||!GRID.seen(cc,[0,GRID.Y,0],o[0]-2,o[0]+2,GRID.ZC-o[1]-6,GRID.ZC-o[1]+40,2))return;const m=this.mat(q,n,k-1),p=M.pt(m,CARD.lamp),b=this.brake(q,n)*hi,d=V.len(V.sub(p,c.pos)),w=1+.012*d;
    a.push(p[0],p[1],p[2]+.12,(.80+.35*hi)*w,(1.15+.75*hi)*(1+.9*b),.10+.07*hi+.10*b,.018+.012*hi,0);for(const s of[-1,1]){const r=M.pt(m,[s*CARD.strip[0],CARD.strip[1],CARD.strip[2]+.08]);a.push(...r,.38*w,.8*(1+1.2*b),.07+.06*b,.012,0);}
    if(n>5150)RSPRAY.push(a,j=>this.at(q,n-j),[c.pos[0],c.pos[1],-c.pos[2]],k-1,1-hi);if(n>5150&&!q.red)RFLAME.push(a,m,q[0],n,sstep(5,12,d));   // 42i_race_spray.js
    if(hi>.01){const far=1+.027*d;for(let j=1;j<=30;j++){const r=this.at(q,n-j*.62),e=exp(-j/8.5)*hi*far**.5;for(const s of[-.42,.42])a.push(r[0]+s,.55,-r[1]+.5,.62*far,(1.9+1.3*b)*e,(.20+.05*b)*e,.05*e,0);
      if(j%2===0&&j<20){const g=.055*hi*(1-j/20)*sstep(0,4,j);a.push(r[0]+.5*sin(j*1.7+k),.6+.05*j,-r[1]+.5,1.6+.22*j,g*.8,g*.95,g*1.15,0);}}
     // the light they throw before them on the wet road
     for(let j=0;j<5;j++){const g=hi*exp(-j/2.4)*far**.4;a.push(o[0],.25,-o[1]-6.2-j*2.6,(1.1+.30*j)*far**.5,.62*g,.70*g,.80*g,0);}}});
   blendAdd();GRID.pg.use({uHard:1,uEye:c.pos,uVP:c.vp,uOff:[0,0,0],uAsp:ASP,uF:cc.F,uDep:POST.black});gl.bindVertexArray(GRID.gv);gl.bindBuffer(gl.ARRAY_BUFFER,GRID.gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,a.length/8);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};})();
// the twenty of the grid are now these: place [x, z, heading, speed] at second t of the city's clock
GRID.car=(i,t)=>{const o=RUN.at(RUN.all()[i],GRID.F0+t*30+425);return[o[0],GRID.ZC-o[1],o[2],o[3]*30];};
GRID.cars=function(cc,pc,t,sec){RUN.draw(cc,pc,t,GRID.F0+sec*30+425);};
