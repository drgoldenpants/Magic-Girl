// ---------- paper and foil over the start straight (the one flight only): twelve pairs of cannons along the walls throw it up when the red lights go out, then it rains evenly over
// the whole width, turns, glints in the lamps and comes to lie on the road (41c). Every scrap is a function of its number and of the time since the lights went out; the same rain in the
// city (39d) and on the track (35), counted in the metres of the grid. A scrap is smeared along its own way through the picture, and none is smaller than two points ----------
const VS_SCRAPS=`#version 300 es
precision highp float;precision highp int;`+G_NOISE+`
layout(location=0)in vec2 aQ;uniform mat4 uVP,uPVP;uniform vec3 uOff,uPOff,uEy,uBx;uniform float uT,uDt,uSh,uGn;uniform vec2 uRes,uZ;out vec2 vQ;flat out vec4 vC;flat out vec3 vG;flat out float vW;
float hs(int i,int k){return h12(ivec2(i,k));}
vec3 way(int i,vec3 u,float z,float t,float t0){float fi=u.x*6.28,sp=.85+.75*hs(i,3),x=-13.+uBx.x*u.x,y=uBx.y*fract(u.y-sp*t/uBx.y);vec3 a=vec3(x,y+.05,z)+vec3(.42*sin(t*(1.1+hs(i,5))+fi),.10*sin(t*(2.3+hs(i,6))+fi*3.),.38*cos(t*(.9+hs(i,7))+fi*2.));
 vec3 g=vec3(x<2.2?-7.9:12.25,1.75,floor((z+112.)/26.+.5)*26.-112.);float e=1.-exp(-2.7*max(t-t0,0.));return mix(g,a,vec3(e,1.-exp(-3.6*max(t-t0,0.)),e));}
mat3 turn(int i,float t){float a=t*(2.2+4.6*hs(i,11))+hs(i,12)*6.28,b=t*(1.6+3.6*hs(i,13))+hs(i,14)*6.28,c=cos(a),s=sin(a),d=cos(b),e=sin(b);return mat3(c,0.,-s,0.,1.,0.,s,0.,c)*mat3(1.,0.,0.,0.,d,e,0.,-e,d);}
void main(){int i=gl_InstanceID;gl_Position=vec4(2.,2.,0.,1.);vQ=vec2(0.);vC=vec4(0.);vG=vec3(0.);vW=1.;
 uvec3 q=uint(i)*uvec3(3518319155u,2882110345u,2360945575u);vec3 u=vec3(q>>8u)*5.9604645e-8;float k=floor((uEy.z+5.-u.z*uBx.z)/uBx.z),z=(u.z+k)*uBx.z,t0=.06+.95*hs(i,21);
 if(uT<t0||hs(i,int(k)+40)>smoothstep(uZ.x-260.,uZ.x,z)*smoothstep(uZ.y+60.,uZ.y,z))return;
 vec3 p=way(i,u,z,uT,t0),r=way(i,u,z,uT-uDt,t0);vec4 c=uVP*vec4(p+uOff,1.),b=uPVP*vec4(r+uPOff,1.);if(c.w<1.2||b.w<1.2)return;
 float d=c.w,vis=smoothstep(2.2,8.,d)*smoothstep(uBx.z-8.,uBx.z*.72,d)*smoothstep(uBx.y,uBx.y-2.5,p.y)*smoothstep(0.,.12,uT-t0);/* it stops raining: fewer and fewer from the eleventh second on */{float e=hs(i,31),te=10.6+3.4*e*e;vis*=smoothstep(te,te-.5,uT);}if(vis<=0.||abs(c.x)>c.w*1.5||abs(c.y)>c.w*1.5)return;
 mat3 R=turn(i,uT);float w=.027+.017*hs(i,8),l=w*(1.5+1.2*hs(i,9));vec4 A=uVP*vec4(R[0]*l,0.),B=uVP*vec4(R[2]*w,0.);vec2 n=c.xy/c.w,h=uRes*.5,a=(A.xy-n*A.w)/c.w*h,e=(B.xy-n*B.w)/c.w*h;
 // the turned scrap as a slanted box in picture points: long and short half axis
 float P=a.x*a.x+e.x*e.x,S=a.y*a.y+e.y*e.y,Q=a.x*a.y+e.x*e.y,m=.5*(P+S),D=sqrt(max(.25*(P-S)*(P-S)+Q*Q,0.)),l1=sqrt(max(m+D,1e-6)),l2=sqrt(max(m-D,1e-6)),th=.5*atan(2.*Q,P-S+1e-9);vec2 u1=vec2(cos(th),sin(th)),u2=vec2(-u1.y,u1.x);
 float L1=max(l1,1.),L2=max(l2,1.),cov=min(l1*l2/(L1*L2),1.);vec2 e1=u1*(L1+.5),e2=u2*(L2+.5),s=(b.xy/b.w-n)*h*uSh;float sl=length(s),ex=2.*(abs(dot(e1,s))+abs(dot(e2,s)))/max(sl,1e-3);cov*=1./(1.+sl/max(ex,1.));
 vec2 o=e1*aQ.x+e2*aQ.y;float sd=dot(o,s);o+=s*smoothstep(-.1,.1,sd/max(ex*sl,1e-3))*step(1e-3,sl);gl_Position=vec4(n+o/h,0.,1.);vQ=aQ;vW=d;
 // light: the lamps stand on both sides, thirteen metres up; tissue lets half of it through, foil throws it back in flashes
 vec3 N=R[1],V=normalize(uEy-p),la=normalize(vec3(-9.8-p.x,13.2-p.y,(fract(p.z/40.)-.5)*-24.)),lb=normalize(vec3(9.84-p.x,13.2-p.y,(fract(p.z/40.+.5)-.5)*-24.));if(dot(N,V)<0.)N=-N;
 float da=dot(N,la),db=dot(N,lb),dif=.5*(max(da,0.)+max(db,0.))+.27*(max(-da,0.)+max(-db,0.)),hi=smoothstep(24.,8.,p.y);vec3 M=reflect(-V,N);float g=pow(max(dot(M,la),0.),26.)+pow(max(dot(M,lb),0.),26.)+.35*pow(max(M.y,0.),6.);
 float f=hs(i,17),y=hs(i,18);vec3 co=f<.16?vec3(.70,.025,.035):f<.30?vec3(.045,.20,.62):f<.52?vec3(.80,.79,.75):f<.62?vec3(.86,.60,.05):f<.70?vec3(.74,.13,.34):f<.76?vec3(.06,.42,.24):vec3(.0);float foil=step(.76,f);vec3 fo=y<.55?vec3(1.,.72,.28):vec3(.86,.93,1.);
 vec3 li=vec3(.90,1.,1.12)*(.16+1.05*dif*(.35+.65*hi))+vec3(.10,.09,.16);vC=vec4((mix(co*li,fo*(.05+.16*dif),foil))*uGn,1.)*cov*vis;vG=fo*vec3(.92,1.,1.10)*foil*g*3.4*(.3+.7*hi)*uGn*cov*vis+co*g*.10*uGn*cov*vis;}`;
const FS_SCRAPS=`in vec2 vQ;flat in vec4 vC;flat in vec3 vG;flat in float vW;uniform sampler2D uDep;out vec4 o;
void main(){vec2 e=(1.-abs(vQ))/max(fwidth(vQ),vec2(1e-4));float a=clamp(e.x,0.,1.)*clamp(e.y,0.,1.),d=texelFetch(uDep,ivec2(gl_FragCoord.xy),0).z;if(d>0.)a*=smoothstep(-.25,.25,d-vW);if(a<=.002)discard;o=vec4((vC.rgb+vG)*a,vC.a*a);}`;
const SCRAPS=(()=>{let R=null;
 return{N:19000,BX:[31,23,125],
  // rt: finished ground of the picture; c, p: camera now and dt pictures before; off, poff: place of the grid in the metres of this world; dep: movement and distance
  draw(rt,c,p,off,poff,sec,dt,dep,gn){if(!JOURNEY||sec<.06||JX&&JX.peek)return;R||=(()=>{const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{va,p:new Prog('scraps',FS_SCRAPS,VS_SCRAPS)};})();
   rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);blendPre();R.p.use({uVP:c.vp,uPVP:p.vp,uOff:off,uPOff:poff,uEy:V.sub(c.pos,off),uBx:this.BX,uT:sec,uDt:dt/30,uSh:.27/dt,uGn:gn,uRes:[W,H],uZ:[-350,30],uDep:dep});gl.bindVertexArray(R.va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.N);gl.bindVertexArray(null);gl.disable(gl.BLEND);},
  city(rt,f){const E=SCENES.E,o=[0,GRID.Y,0];this.draw(rt,E.camAt(f),E.camAt(max(CITY.E0,f-.36)),o,o,GRID.sec(f),.36,POST.env.tex[1],.62);}};})();
