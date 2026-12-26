// ---------- the hills (scene K), only in the journey: a dry stone wall beside her way and sheep ----------
// All of it stands still in the world on the ground of the hill field. HILLIFE.draw(U,F) is called for every moment of the shutter.
const HILLIFE={
 // [metres along her way from picture 2520, to her right] of the wall
 wall:[[40,15],[70,10],[105,8.5],[140,9.5],[165,12],[190,14],[215,11],[250,10],[285,14]],
 sheep:46,
 build(F){const mk=new T1.Mk(),R=rng(6607),P=[];for(let f=2520;f<=2830;f++)P.push(spline(TRACKS.hills.pos,f));
  const way=(s,r)=>{const i=clamp(s,1,P.length-2)|0,a=P[i-1],b=P[i+1],l=Math.hypot(b[0]-a[0],b[2]-a[2]),t=[(b[0]-a[0])/l,(b[2]-a[2])/l];return{x:P[i][0]-t[1]*r,z:P[i][2]+t[0]*r,h:Math.atan2(-t[0],-t[1])};},c4=(c,a=0)=>[...c,a],
   box=(m,c,s,col,j=0)=>{const q=[];for(let i=0;i<8;i++)q.push(M.pt(m,[c[0]+(i&1?.5:-.5)*s[0]+(R()-.5)*j,c[1]+(i&2?.5:-.5)*s[1]+(R()-.5)*j,c[2]+(i&4?.5:-.5)*s[2]+(R()-.5)*j]));for(const[a,b,d,e]of[[0,1,2,3],[4,5,6,7],[0,1,4,5],[2,3,6,7],[0,2,4,6],[1,3,5,7]]){const mid=M.pt(m,c);let n=V.norm(V.cross(V.sub(q[b],q[a]),V.sub(q[d],q[a])));if(V.dot(n,V.sub(q[a],mid))<0)n=V.mul(n,-1);const o=mk.v.length/10;for(const k of[a,b,d,e])mk.v.push(...q[k],...n,...c4(col));mk.i.push(o,o+1,o+2,o+1,o+3,o+2);}},
   at=(x,z,h)=>M.mul(M.tr(x,F.at(x,z),z),M.ry(h));
  // the wall: three courses of rough stones and upright ones on top, here and there fallen
  const line=K=>s=>{const r=spline(K,s)[0];return way(s,r);},W=line(this.wall);
  for(let s=this.wall[0][0];s<this.wall.at(-1)[0];){const len=.42+.34*R(),p=W(s),m=at(p.x,p.z,p.h),low=noise3(s*.09,3.3,1.1)<.30?1:0;for(let k=0;k<(low?2:4);k++){const top=k===3,g=.55+.40*R(),c=D(152*g+20,148*g+20,138*g+18),moss=R()<.16;box(m,[(R()-.5)*.08,.10+k*.21+(top?.04:0),(R()-.5)*.3],top?[.34,.17+.10*R(),len*1.0]:[.50-.05*k,.23,len*1.04],moss?V.mix(c,D(96,118,52),.6):c,.07);}s+=len*1.0;}
  // sheep: fleece, dark face, ears, thin legs; most of them graze. A dark patch lies under each
  for(let i=0;i<this.sheep;i++){const s=62+230*R(),side=R(),r=side<.45?13+13*R()*R():-(6+13*R()),p=way(s,r),h=R()*TAU,m=M.mul(at(p.x,p.z,h),M.sc(1.15,1.15,1.15)),lamb=R()<.22?.62:1,q=M.mul(m,M.sc(lamb,lamb,lamb)),gr=R()<.7,w=.76+.16*R(),col=[w,w*.97,w*.88],e=R()*20;mk.m=q;
   mk.grid(9,12,(u,v)=>{const a=u*PI,b=v*TAU,k=.90+.24*noise3(cos(a)*5+e,sin(b)*sin(a)*5,cos(b)*sin(a)*5);return[.25*k*sin(a)*cos(b),.60+.27*k*sin(a)*sin(b),-.50*k*cos(a)];},(u,v)=>c4(V.mul(col,.72+.36*noise3(u*13+e,v*17,3.1)),.12),-1);
   const hy=gr?.22:.86,hz=gr?-.70:-.66;mk.tube([[0,.13],[.5,.11],[1,.085]].map(([t,r_])=>[[0,mix(.70,hy+.04,t),mix(-.40,hz+.05,t)],r_,r_]),8,()=>c4(col));mk.ball([0,hy,hz-.06],gr?[.075,.12,.09]:[.075,.085,.13],7,8,()=>c4([.035,.032,.030]));for(const k of[-1,1])mk.ball([k*.11,hy+.05,hz+.01],[.065,.022,.030],4,6,()=>c4([.05,.045,.042]));
   for(const[x,z]of[[-.12,-.28],[.12,-.24],[-.12,.30],[.12,.27]])mk.tube([[[x,.42,z],.040,.040],[[x,0,z+(R()-.5)*.1],.030,.030]].map(([c,a,b])=>[c,a,b]),5,()=>c4([.04,.037,.034]));mk.m=null;
   const o=mk.v.length/10;for(let k=0;k<=10;k++){const a=k/10*TAU,x=p.x+(k?cos(a)*.62*lamb-.22:-.22),z=p.z+(k?sin(a)*.62*lamb-.05:-.05);mk.v.push(x,F.at(x,z)+.06,z,0,1,0,...D(44,82,34),0);}for(let k=1;k<=10;k++)mk.i.push(o,o+k,o+k%10+1);}
  {let bad=0;for(let k=0;k<mk.v.length;k+=10){const l=Math.hypot(mk.v[k+3],mk.v[k+4],mk.v[k+5]);if(!(l>.3)){bad++;mk.v[k+3]=0;mk.v[k+4]=1;mk.v[k+5]=0;}}this.bad=bad;}   // the poles of round things have no normal of their own
  this.n=mk.i.length;const g=gl,a=this.vao=g.createVertexArray(),v=g.createBuffer(),i=g.createBuffer();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(mk.v),g.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24]].forEach(([l,n,o])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,40,o);});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,i);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(mk.i),g.STATIC_DRAW);g.bindVertexArray(null);
  this.p=new Prog('hlife',(HILLIFE.FS()),(HILLIFE.VS()));},
 VS:()=>`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;`+LANDGL+`out vec3 vW,vN;out vec4 vC,vA,vB;void main(){vW=aP;vN=aN;vC=aC;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`,
 FS:()=>KGL+LANDV+`in vec3 vW,vN;in vec4 vC,vA,vB;uniform vec3 uHz;uniform vec4 uHzK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// stone (colour alpha 2 to 3, what goes beyond 2 is the way down to its foot; 4: trodden, without moss): fine relief, cracks, lichen, moss where it lies open to the sky, damp at the foot
float sth(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float stn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(sth(i),sth(i+e.yxx),f.x),mix(sth(i+e.xyx),sth(i+e.yyx),f.x),f.y),mix(mix(sth(i+e.xxy),sth(i+e.yxy),f.x),mix(sth(i+e.xyy),sth(i+e.yyy),f.x),f.y),f.z);}
float str(vec3 p,float px){float a=stn(p*2.3+4.1),b=stn(p*vec3(6.,9.,6.)+a*2.),e=smoothstep(.10,.02,px),h=a*.55+b*.30;if(e>0.)h+=e*(.16*stn(p*19.)+.09*stn(p*43.));return h-.22*smoothstep(.055,.0,abs(stn(p*3.1+9.)-.5))-.10*e*smoothstep(.05,.0,abs(stn(p*8.3+2.)-.5));}
void main(){vec3 v=normalize(uEye-vW),n=dot(vN,vN)>1e-6?normalize(vN):vec3(0.,1.,0.);if(dot(n,v)<0.)n=-n;float d=distance(vW,uEye);vec4 C=vC;float dark=1.;
 if(C.a>1.5){float tr=step(3.5,C.a),ft=(C.a-2.)*(1.-tr),px=d*.0011,e=max(.006,px),h=str(vW,px);vec3 g=vec3(str(vW+vec3(e,0.,0.),px),str(vW+vec3(0.,e,0.),px),str(vW+vec3(0.,0.,e),px))-h;g/=e;vec3 n0=n;n=normalize(n-.085*(g-n*dot(n,g)));
  float big=stn(vW*1.1+2.),fine=stn(vW*31.);C.rgb*=mix(.62,1.32,smoothstep(.12,.88,h))*mix(vec3(1.06,1.,.92),vec3(.93,.98,1.05),big);dark=mix(.55,1.,smoothstep(.10,.42,h));
  float li=smoothstep(.62,.72,stn(vW*4.7+6.)*.8+.25*fine)*smoothstep(-.2,.4,n0.y);C.rgb=mix(C.rgb,vec3(.42,.42,.30)*(.8+.4*fine),li*.65*(1.-tr));
  float mo=smoothstep(.44,.72,n0.y*.62+.52*stn(vW*2.6+1.)+.22*(stn(vW*13.)-.5)-.10)*(1.-tr);C.rgb=mix(C.rgb,mix(vec3(.050,.085,.020),vec3(.135,.185,.045),stn(vW*24.)*.7+.3*fine),mo*.86);dark=mix(dark,1.,mo*.6);
  dark*=mix(1.,.42,smoothstep(.30,.62,ft));C.a=0.;}
 float nl=dot(n,uL),cs=csh(vW.xz);vec3 c=C.rgb*dark*(uAmb*mix(.55,1.05,n.y*.5+.5)+uSunC*.86*cs*(max(0.,nl)+C.a*max(0.,-nl)));oC=vec4(mix(c,uHz,uHzK.x*(1.-exp(-d*uHzK.y))),1.);oV=velo(vA,vB);}`,
 draw(U,F){if(!this.vao)this.build(F);this.p.use(U);gl.bindVertexArray(this.vao);gl.drawElements(gl.TRIANGLES,this.n,gl.UNSIGNED_INT,0);gl.bindVertexArray(null);}};
