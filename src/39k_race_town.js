// ---------- the town behind the race passes by (the one flight only) ----------
// Behind the track stands one picture of the town with the distance of everything in it (39d_city_grid.js, horizon). Seen from always the same place it stood still for six seconds beside a race at full speed.
// Now the eye glides on in it: for every point of the screen the place in the picture is looked up that is seen from where the eye is by now, near houses pass and far ones stay. When she climbs, the town itself takes over
// at the same place and with the same speed (GRID.farAt)
const TOWNGO={V:.15,N0:5244,R:50,MIX:6,   // metres a picture, first picture, pictures until that speed is reached, pictures in which the town itself takes over
 // metres the eye has gone at x (0.5: first picture of the last leg)
 s(x){const n=x+5515.5-this.N0,R=this.R,u=clamp(n/R);return this.V*(R*(u*u*u-u*u*u*u/2)+max(0,n-R));},
 // from X0 to the last leg: takes over place and speed here, and has those of the last leg there
 on(u,D,L){const a=this.s(GRID.X0),b=this.V*L,p=(D*2.42-b)/(D-a-b);return a+b*u+(D-a-b)*u**p;},
 // the map: what has to be added to the slopes (x/z, y/z) of a ray to find it in the picture
 map(cc,pc,f){const x=f+4453-5515.5,s=this.s(x);if(!JOURNEY||s<=0||x>GRID.X0+this.MIX)return POST.black;const q=GRID.horizon(),E=GRID.EYE,e=GRID.farAt(cc,x),/* the eye of the town itself, so that both lie on each other where they change */r=this.rt||=new RT(W,H,1);if(r.w!==W||r.h!==H)r.alloc(W,H);
  r.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.p||=new Prog('towngo',FS_TOWNGO),{...camU(cc,pc,0),uHd:q.dep,uHr:q.r,uGo:[e[0]-E[0],(e[1]-E[1])*sstep(5244,5300,f+4453),E[2]-e[2]]});POST.env.bind();return r.tex[0];}};
const FS_TOWNGO=`in vec2 uv;uniform sampler2D uHd;uniform vec4 uHr;uniform vec3 uGo;uniform mat4 uCamM;uniform float uF,uAsp;out vec4 o;
float at(vec2 b){return textureLod(uHd,clamp(b/uHr.xy*.5+vec2(.5,uHr.z),.001,.999),0.).z;}
void main(){o=vec4(0.);vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));if(d.y<-.006||d.z>-.05)return;vec2 a=d.xy/-d.z,h=a;float z0=9.,ok=0.;bool hole=false;
 // along the ray from near to far: the first thing the picture has at just this distance
 for(int i=0;i<30;i++){float z=z0*1.22;vec2 b=(uGo.xy+a*z)/(z+uGo.z);float D=at(b);
  if(D<=z+uGo.z){float l=z0,r=z;for(int j=0;j<6;j++){float m=(l+r)*.5;if(at((uGo.xy+a*m)/(m+uGo.z))<=m+uGo.z)r=m;else l=m;}b=(uGo.xy+a*r)/(r+uGo.z);
   if(r+uGo.z-at(b)<.06*r+1.){h=b;ok=1.;break;}
   if(!hole){hole=true;h=(uGo.xy+a*l)/(l+uGo.z);}}   // behind an edge: what stands beside it, if nothing else is found
  z0=z;}
 if(ok<.5&&!hole){float z=max(at(a)-uGo.z,z0);h=z>4900.?a:(uGo.xy+a*z)/(z+uGo.z);}
 o=vec4(h-a,0.,1.);}`;
// while the town itself takes over: first the picture, then the town over it, thinner at first
{const sky0=GRID.sky,far0=GRID.far;GRID.far=function(cc,pc){return this.hold?0:far0.call(this,cc,pc);};
 GRID.sky=function(cc,pc,f){const l=!(JX&&JX.peek)&&this.up(),k=l?(l.x-this.X0+1)/TOWNGO.MIX:0;if(k<=0||k>=1)return sky0.call(this,cc,pc,f);this.hold=1;try{sky0.call(this,cc,pc,f);}finally{this.hold=0;}this.farK=k*k*(3-2*k);try{sky0.call(this,cc,pc,f);}finally{this.farK=1;}};}
