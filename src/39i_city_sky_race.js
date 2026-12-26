// ---------- the race and its sky: the same one as over the city ----------
//  behind the track stands a picture of the town that was taken once (39d_city_grid.js, horizon). Its sky was taken with it and stood still; over that part the same living sky is laid now, seen by the
// camera of the race from the same place in the town (EYE), its light brought through the same table. The clock runs on: picture 784 of the race follows picture 4811 of the city
// the town in that picture covers much of the sky: a first pass (FS_RMASK) writes depth 0 where it stands and 1 where the sky is open, so that clouds, moon and stars are only drawn there
{const FS_RMASK=()=>`in vec2 uv;uniform sampler2D uHd,uNd,uWp;uniform vec4 uHr,uHs;uniform mat4 uCamM;uniform float uF,uAsp;out vec4 o;
void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));vec2 q=d.xy/-d.z+texture(uWp,uv).xy,t=clamp(q/uHr.xy*.5+vec2(.5,uHr.z),.001,.999),n=q/uHs.xy*.5+vec2(.5,uHs.z),e=abs(n-.5);
 float z=texture(uHd,t).z;if(d.z<0.&&max(e.x,e.y)<.495)z=textureLod(uNd,n,0.).z;o=vec4(0.);gl_FragDepth=d.y<-.004||z<=5000.?0.:1.;}`,FS_RSKY=()=>`in vec2 uv;uniform sampler2D uS,uTr,uHd,uNd,uWp;uniform vec4 uHr,uHs;uniform mat4 uCamM,uVP,uPVP;uniform float uF,uAsp;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));if(d.y<-.002)discard;vec2 q=d.xy/-d.z+texture(uWp,uv).xy,t=clamp(q/uHr.xy*.5+vec2(.5,uHr.z),.001,.999),n=q/uHs.xy*.5+vec2(.5,uHs.z),e=abs(n-.5);
 float z=texture(uHd,t).z;if(d.z<0.&&max(e.x,e.y)<.495)z=textureLod(uNd,n,0.).z;float k=smoothstep(5000.,8600.,z);if(k<=0.)discard;
 vec3 u=pow(clamp(texture(uS,uv).rgb/20.,0.,1.),vec3(1./3.)),c=vec3(texture(uTr,vec2(u.r,.5)).r,texture(uTr,vec2(u.g,.5)).g,texture(uTr,vec2(u.b,.5)).b);
 vec4 a=uVP*vec4(d,0.),b=uPVP*vec4(d,0.),v0=uVP*vec4(0.,0.,-1.,0.);vec2 r=(a.xy/a.w-v0.xy/v0.w)*vec2(uAsp,1.);c+=vec3(.0045,.0093,.0158)*exp(-length(r)/.24)*(1.+.3*exp(-abs(r.y)*9.));
 oC=vec4(c*k,k);oV=vec4((a.xy/a.w-b.xy/b.w)*.5*k,2e4*k,k);}`,old=GRID.sky;
 GRID.sky=function(cc,pc,f){CSKY.seen=null;old.call(this,cc,pc,f);if(CSKY.seen!=null||JX&&JX.peek)return;   // the climb draws the town itself, with its own sky
  const E=SCENES.E,P=POST,keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const mk=c=>mkCam([...c.w.slice(0,12),0,0,0,1],this.farAt(c,this.X0),c.F,.12,9000),cam=mk(cc),pcam=mk(pc);[CAMX,CAMO,SWING]=keep;
  const q=this.horizon(),HU={uWp:this.wp,uHd:q.dep,uNd:q.n.dep,uHr:q.r,uHs:q.n.r};
  E.targets();E.rt.bind([0,0,0,1]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);gl.depthMask(true);gl.disable(gl.BLEND);gl.colorMask(false,false,false,false);fsq(this.rm||=new Prog('rmask',FS_RMASK()),{...camU(cc,pc,0),...HU});gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);const F=f+4028;const X={f:F,t:F/FPS,race:1,after:1,cam,pcam,pass:'main',ref:null,u:E.uni(cam,pcam,F)};CITY.part.sky.draw(X);CITY.part.sky.glow(X);E.rt.resolve();   // glow: the aircraft fly on
  P.env.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  fsq(this.rs||=new Prog('rsky',FS_RSKY()),{...camU(cc,pc,0),uS:E.rt.tex[0],uTr:q.tr,...HU});gl.disable(gl.BLEND);CSKY.seen=f;CSKY.deep=14000;};}
