// ---------- how a race car rides on the road (the one flight only): every wheel is a mass between two springs, the tyre and the suspension, and the road shakes it. Hub, body, rubber, the turning of the wheel and what the tyre tears off the wet road ----------
// Everything is a pure function of the place of the car on the track, so every picture can be drawn by itself: the road is a list of knocks fixed to its metres, and a wheel is the sum of what is left of the last knocks (a damped spring struck at a place answers with exp(-a t) sin(w t)).
const RIDE={R:.352,V:2.8,
 STAT:-.013,   // metres the hub stands lower than on an unloaded tyre
 // the knocks a wheel gets that runs x metres right of the axis, between the metres a and b: [metre, metres high]. The joints of the asphalt are those one sees (41c_race_road.js), between them the grain and the dents of the road
 knocks(a,b,x){const o=[],l=Math.round(x*1.6),P=18.5;for(let k=Math.floor((a-9.25)/P)-1;k<=Math.ceil((b-9.25)/P);k++){const s=k*P+9.25-.25*sin(x*1.7)-.12*sin(x*5.3);if(s>a&&s<=b)o.push([s,.016+.020*hash1(k*7.31+.4)**2,k]);}
  const C=2.35;for(let k=Math.floor(a/C);k<=Math.floor(b/C);k++){const h=hash1(k*3.17+l*11.9),g=hash1(k*5.71+l*3.3+2),s=(k+.9*g)*C;if(s>a&&s<=b)o.push([s,(hash1(k*9.13+l*1.7)-.5)*(h>.90?.044:h>.6?.022:.012)]);}return o;},
 // what one wheel does at metre s: [hub, the slow part the body gets, the shiver of the wing], metres up
 wheel(s,x,w,a){const V=this.V;let h=0,b=0,q=0;for(const[p,A]of this.knocks(s-105,s,x)){const t=(s-p)/V/30;if(t<.42){h+=A*exp(-a*t)*sin(w*t);q+=A*exp(-9*t)*sin(80*t+.4);}b+=A*exp(-4.2*t)*sin(13.6*t);}return[h,b,q];},
 // the car at metre s, x metres right of the axis, v metres a picture. hub: rear left, rear right, front left, front right; body: up, nose (radians), side (radians), wing
 at(s,x,v){const on=sstep(.5,2.1,v),W=[[0,-.86,69,8.5],[0,.86,66,8.5],[4.2,-.90,78,9.5],[4.2,.90,75,9.5]].map(([z,d,w,a])=>this.wheel(s+z,x+d,w,a)),lim=h=>.058*Math.tanh(h*1.95/.058),b=W.map(w=>w[1]);
  return{hub:W.map(w=>this.STAT+on*lim(w[0])),body:[on*.27*(b[0]+b[1]+b[2]+b[3]),on*.10*(b[0]+b[1]-b[2]-b[3]),on*.21*(b[1]+b[3]-b[0]-b[2]),on*.42*(W[0][2]+W[1][2])]};},
 // it.way: [metre of the rear axle, metres right of the axis, metres a picture]; it.open: she hands over the letter, there the body stays still (39p_letter.js)
 uni(it){const w=it.way,k=1-(it.open||0);if(!w)return{uHub:[0,0,0,0],uHub0:[0,0,0,0],uBody:[0,0,0,0],uBody0:[0,0,0,0],uSpin:0,uArc:0};const a=this.at(...w),b=this.at(w[0]-w[2]*.5,w[1],w[2]),on=sstep(.05,1.2,w[2]);a.w=w;a.turn=(w[0]/this.R)%(2*PI);it.ride=a;
  return{uHub:a.hub,uHub0:b.hub,uBody:a.body.map(v=>v*k),uBody0:b.body.map(v=>v*k),uSpin:a.turn,uArc:1.25*on};},
 // ---- the road under the tyres and what flies behind them. seen: the cars near the eye in this picture
 seen:[],begin(){this.seen=[];},
 note(it,T,eye){if(!it.way)return;if(!it.ride)this.uni(it);const m=T?M.mul(T,it.m):it.m,d=Math.hypot(m[12]-eye[0],m[14]-eye[2]);if(d<16)this.seen.push({m,d,no:it.no||0,r:it.ride,open:it.open||0,k:sstep(16,11,d)*sstep(.9,2.2,it.ride.w[2])});},
 WH:[[-.86,0,.215],[.86,0,.215],[-.90,-4.2,.19],[.90,-4.2,.19]],
 put(a,P,uv,c){const v=(i)=>a.push(...P[i],...uv[i],...c);v(0);v(1);v(2);v(0);v(2);v(3);},
 show(a,rt,cc,o={}){if(!a.length)return;if(!this.va){this.va=gl.createVertexArray();this.vb=gl.createBuffer();gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);[3,4,4].reduce((q,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,q);return q+n*4;},0);}
  rt.bind();gl.disable(gl.DEPTH_TEST);blendPre();(this.p||=new Prog('rtyre',FS_RTYRE,VS_RTYRE)).use({uVP:cc.vp,uEye:cc.pos,uFg:POST.black,uC:POST.black,uOcc:0,...o});gl.bindVertexArray(this.va);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,a.length/11);gl.disable(gl.BLEND);gl.bindVertexArray(null);},
 // on the finished ground, before the cars are laid over it: the dark place where the rubber stands on the road (it widens and pales when the wheel jumps), and the pressed wet lane behind it with fine lines that rush by
 ground(rt,cc,up=0){const a=[];for(const c of this.seen)this.WH.forEach(([x,z,w],i)=>{const h=c.r.hub[i],q=(x0,x1,z0,z1,y)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]].map(p=>M.pt(c.m,p)),U=(x0,x1,z0,z1)=>[[x0,z0,w,h],[x1,z0,w,h],[x1,z1,w,h],[x0,z1,w,h]],L=i<2?5.2:2.6;
   this.put(a,q(x-.42,x+.42,z,z+L,up+.004),U(-.42,.42,0,L),[3,c.k,c.r.w[0]-z,x*3+c.no]);this.put(a,q(x-.42,x+.42,z-.6,z+.7,up+.006),U(-.42,.42,-.6,.7),[2,c.k,0,0]);});this.show(a,rt,cc);},
 // over the finished picture: mist and drops torn off behind the contact, crumbs of rubber. What stands nearer to the eye hides them (fg: layer of the girl and the red car)
 air(rt,cc,fg){const a=[],E=cc.pos;for(const c of this.seen){const s=c.r.w[0],v=c.r.w[2];this.WH.forEach(([x,z,w],i)=>{if(i>1&&c.d>9)return;const h=max(0,c.r.hub[i]-this.STAT),n=i<2?8:4,kn=1+16*h;
    for(let j=n-1;j>=0;j--){const zz=z+.42+.30*j+.035*j*j,W=w+.10+.085*j,H=.17+.085*j,p=[[x-W,0,zz],[x+W,0,zz],[x+W,H,zz],[x-W,H,zz]].map(q=>M.pt(c.m,q)),near=sstep(.9,2.4,V.len(V.sub(p[0],E)));if(near<=0)continue;this.put(a,p,[[-1,0,W,H],[1,0,W,H],[1,1,W,H],[-1,1,W,H]],[0,c.k*near*(i<2?1:.6)*kn*exp(-j*.19),s*.9+j*3.7+x*5,exp(-((zz-1.2)**2)*.5-((Math.abs(x)-.55)**2)*3)*(i<2?1:0)]);}
    // drops and crumbs: they leave the rubber behind the contact, some low and fast, some carried up by the tread
    const K=floor(s/v);for(let k=K;k>K-9;k--)for(let q=0;q<(i<2?9:4);q++){const R=e=>hash1(k*17.31+q*5.77+i*3.1+e*1.93+c.no*7.7),age=s/v-k-R(0),cr=q===0&&R(9)>.45;if(age<.12)continue;const back=v*(.22+.55*R(1)),uy=cr?.02+.06*R(2):.012+.17*R(2)**2.2,sd=(R(3)-.5)*.05,X=x+(R(4)<.6?(R(4)<.3?-1:1)*w*(.86+.2*R(5)):(R(5)-.5)*2*w),at=t=>[X+sd*t,max(.012,.03+uy*t-.0055*t*t),z+.16+back*t];
      const A=at(max(.05,age-.13)),B=at(age+.13);if(A[1]<=.0121&&age>1||B[2]-z>5)continue;const P=M.pt(c.m,A),Q=M.pt(c.m,B),d=V.sub(Q,P),e=V.sub(E,P),l=V.len(e);if(l<1.1)continue;const S=V.mul(V.norm(V.cross(d,e)),(cr?.0065:.0026+.0024*R(6))+l*.0004),f=c.k*(1-age/9)*sstep(1.1,2.2,l);
      this.put(a,[V.sub(P,S),V.add(P,S),V.add(Q,S),V.sub(Q,S)],[[-1,0,0,0],[1,0,0,0],[1,1,0,0],[-1,1,0,0]],[cr?4:1,f*(i<2?1:.5)*(cr?.8:.15+.17*R(7)),0,0]);}});
   // a hard joint: the plate under the floor strikes the road, a few short sparks
   for(const[p,A]of c.open?[]:this.knocks(s-v*7,s,c.r.w[1]))if(A>.0325)for(let q=0;q<7;q++){const R=e=>hash1(p*3.7+q*9.1+e*2.3+c.no*5.1),age=(s-p)/v-R(0)*1.5,life=2.5+3.5*R(1);if(age<.1||age>life)continue;const uy=.02+.09*R(2)**2,sd=(R(3)-.5)*.07,X=(R(4)-.5)*.6,bk=v*(.30+.35*R(5)),at=t=>[X+sd*t,max(.015,.03+uy*t-.0055*t*t),-.5+bk*t],P=M.pt(c.m,at(max(.02,age-.24))),Q=M.pt(c.m,at(age+.24)),e=V.sub(E,P),l=V.len(e);if(l<1.3)continue;
     const S=V.mul(V.norm(V.cross(V.sub(Q,P),e)),.0035+l*.0006);this.put(a,[V.sub(P,S),V.add(P,S),V.add(Q,S),V.sub(Q,S)],[[-1,0,0,0],[1,0,0,0],[1,1,0,0],[-1,1,0,0]],[5,c.k*(1-age/life),R(6),0]);}}
  this.show(a,rt,cc,{uFg:fg,uOcc:fg?1:0});},
 // the start in the city: the same, under its sharp layer of cars and over it. Its road lies a little higher
 city(rt,cam,k,under){const c=RUN.cam(cam),s=this.seen;this.seen=s.map(q=>({...q,k:q.k*k}));if(under)this.ground(rt,c,.045);else this.air(rt,c);this.seen=s;},
 // hot air behind the exhaust: what lies behind it trembles a little (over the finished picture, from a copy of it)
 heat(rt,cc,fg){const a=[],E=cc.pos;for(const c of this.seen){const x=M.dir(cc.w,[1,0,0]);for(let j=5;j>=0;j--){const z=.62+.42*j,p=M.pt(c.m,[0,.60+.05*j,z]),l=V.len(V.sub(p,E));if(l<1.2)continue;const w=.20+.07*j,h=.17+.055*j,X=V.mul(x,w),Y=[0,h,0];this.put(a,[V.sub(V.sub(p,X),Y),V.sub(V.add(p,X),Y),V.add(V.add(p,X),Y),V.add(V.sub(p,X),Y)],[[-1,-1,0,0],[1,-1,0,0],[1,1,0,0],[-1,1,0,0]],[6,c.k*sstep(1.2,2.4,l)*(1-j*.13),c.r.w[0]*.19+j*1.3,cc.F/l]);}}
  if(!a.length)return;const r=this.hr||=new RT(W,H,1);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);r.bind();fsq(POST.copy,{uC:rt.tex[0]});this.show(a,rt,cc,{uFg:fg,uOcc:1,uC:r.tex[0]});},
 // the car in the map of its shadow, with the wheels where they are now (renderShadow, 60_main.js, has just drawn her into the same map)
 none:{mesh:{draw(){}},m:M.id(),u:{}},
 shade(sm,it){if(typeof JX!=='undefined'&&JX&&JX.peek)return;const u=this.uni(it);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,3);(this.ps||=new Prog('rshade',FS_DEPTH,VS_RCAR)).use({uVPo:sm,uPVPo:sm,uM:it.m,uPM:it.m,uSteer:it.steer||0,uSquat:it.squat||0,uOpen:0,uDrop:0,uHub:u.uHub,uHub0:u.uHub0,uBody:[0,0,0,0],uBody0:[0,0,0,0],uSpin:u.uSpin});CAR.draw();gl.disable(gl.POLYGON_OFFSET_FILL);},
 hop(it){return it&&it.way?this.uni(it).uHub.map(h=>max(0,h-this.STAT)):[0,0,0,0];}};
const VS_RTYRE=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec4 aQ;layout(location=2)in vec4 aC;uniform mat4 uVP;out vec3 vP;out vec4 vQ,vC,vS;void main(){vP=aP;vQ=aQ;vC=aC;gl_Position=vS=uVP*vec4(aP,1.);}`;
const FS_RTYRE=G_NOISE+`in vec3 vP;in vec4 vQ,vC,vS;uniform vec3 uEye;uniform sampler2D uFg,uC;uniform float uOcc;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){oV=vec4(0.);float k=vC.y,D=length(uEye-vP);vec4 o=vec4(0.);
 if(uOcc>.5){vec2 u=vS.xy/vS.w*.5+.5,px=1.6/vec2(textureSize(uFg,0));float m=0.;for(int i=0;i<5;i++){vec2 e=i==0?vec2(0.):i<3?vec2(float(i)*2.-3.,0.):vec2(0.,float(i)*2.-7.);float z=texture(uFg,u+e*px).z;m=max(m,z>0.?smoothstep(-.12,.03,z-D):1.);}k*=m;}
 if(k<=.002)discard;
 if(vC.x<.5){float x=vQ.x*vQ.z,y=vQ.y*vQ.w,e=smoothstep(1.,.45,abs(vQ.x))*smoothstep(1.,.25,vQ.y)*smoothstep(0.,.07,y);vec2 q=vec2(x*5.+vC.z*.13,y*7.-vC.z*1.3);float n=n2(q)*.55+n2(q*vec2(2.7,2.1)+vC.z)*.30+n2(q*vec2(6.5,3.)+3.*vC.z)*.15,d=e*exp(-y*3.2)*smoothstep(.30,.80,n+.16*exp(-y*9.));float a=clamp(d*.40*k,0.,.55);o=vec4(vec3(.125,.150,.185)*a+vec3(.36,.045,.012)*a*vC.w*.22,a);}
 else if(vC.x<1.5){float a=k*(1.-abs(vQ.x))*smoothstep(0.,.3,vQ.y)*smoothstep(1.,.6,vQ.y);o=vec4(vec3(.42,.50,.60)*a,a*.6);}
 else if(vC.x<2.5){float g=max(0.,vQ.w+.013),w=vQ.z,x=smoothstep(w+.05+g*2.5,w-.05,abs(vQ.x)),z=exp(-pow(abs(vQ.y)/(.17+g*3.),2.)),a=k*x*z*(.92-12.*g);o=vec4(vec3(0.),clamp(a,0.,.92));}
 else if(vC.x<3.5){float w=vQ.z,z=vQ.y,x=vQ.x,f=exp(-z*.55)*smoothstep(0.,.10,z),m=vC.z-z,in_=smoothstep(w+.03,w-.03,abs(x));float l=n2(vec2(x*85.+vC.w,m*.33)),l2=n2(vec2(x*30.+vC.w,m*.21+9.)),g=smoothstep(3.2,.4,z);
  float dk=in_*(.34+.34*(l2-.5)*2.)*f,edge=exp(-pow((abs(x)-w-.012-.02*l2)/.020,2.)),lt=(edge*(.35+.9*l)+in_*smoothstep(.62,.86,l)*.55*g)*f*k;dk*=k;o=vec4(vec3(.17,.205,.25)*lt*.75,clamp(dk+lt*.35,0.,.85));}
 else if(vC.x>5.5){vec2 q=vQ.xy*vec2(5.,3.5)+vec2(vP.x,vP.y*2.-vC.z*3.);vec2 n=vec2(n2(q+vC.z)-.5,n2(q*1.3+9.-vC.z*1.7)-.5)+.5*vec2(n2(q*2.3+3.)-.5,n2(q*2.1+17.)-.5);float m=k*smoothstep(1.,.25,length(vQ.xy));o=vec4(textureLod(uC,vS.xy/vS.w*.5+.5+n*vec2(.0019,.0028)*min(vC.w,.8)*m,0.).rgb,1.)*smoothstep(0.,.25,m);}
 else if(vC.x>4.5){float a=k*(1.-abs(vQ.x))*smoothstep(0.,.5,vQ.y)*smoothstep(1.,.8,vQ.y);o=vec4(vec3(5.,1.9,.42)*(.6+.8*vC.z)*a,0.);}
 else{float a=k*smoothstep(1.,.5,abs(vQ.x))*smoothstep(0.,.15,vQ.y)*smoothstep(1.,.85,vQ.y);o=vec4(vec3(.012)*a,a);}
 oC=o;}`;
