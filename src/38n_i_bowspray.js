// ---------- spray at the bows of the one flight: where a ship meets a wave the water is torn up into veils and heavy drops that fall back ----------
// Every puff is thrown again and again with a chance of its own; its age follows from the time alone, so each picture stands for itself. It is hidden by what stands before it.
const VS_BOWSP=`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec2 aQ;uniform mat4 uVP,uM,uCamM;uniform vec3 uEye;uniform vec4 uBw,uBq;uniform float uT,uF;uniform vec2 uRes;out vec2 vQ;out vec3 vP;out float vA;flat out vec2 vS;
// uBw: length of the ship, half width of the stem's roll, size, strength | uBq: way of the ship a second, period of the swell, moment of it, share of fine drops
float h1(float n){return fract(sin(n)*43758.5453);}
void main(){float i=float(gl_InstanceID),L=1.5+1.4*h1(i*1.37+3.),t=uT+L*h1(i*7.13),m=floor(t/L),a=t-m*L,s=i*3.17+m*11.93,u=h1(s+1.),v=h1(s+2.),w=h1(s+3.),k=h1(s+4.),g=h1(s+5.)<.5?-1.:1.;bool dr=k<uBq.w;
 float b=uT-a,sw=pow(.5+.5*sin(b*6.2832/uBq.y+uBq.z),3.),x=uBw.x*(.5-.004-.085*u*u),back=1.-u,k0=uBw.z;
 // thrown forward and out from the stem, higher when the bow drops into a wave
 vec3 p=vec3(x-uBq.x*a*.0,.12*k0,g*uBw.y*(.10+1.5*sqrt(max(0.,(.5-x/uBw.x)/.085)))),q=vec3(-.5*w,(.9+1.7*v)*(.45+.95*sw)*(.35+.65*back),g*(.8+1.5*w))*k0*(dr?1.25:1.);
 float dg=dr?.5:1.5,e=(1.-exp(-dg*a))/dg;p+=q*e;p.y-=(dr?4.6:1.5)*.5*a*a*.62;p.x-=uBq.x*a;
 float r=dr?.035*k0*(.6+w):k0*(.20+.34*v)*(.55+1.0*a);vec4 c=uM*vec4(p,1.);float ds=length(c.xyz-uEye),px=ds/(uF*uRes.y*.5),r0=r;r=max(r,.75*px);vS=vec2(k*97.,dr?1.:0.);
 float f=a/L;vA=uBw.w*(dr?.8*(1.-smoothstep(.6,1.,f)):.40*smoothstep(0.,.12,f)*pow(1.-f,1.4))*(.30+.70*sw)*pow(r0/r,2.)*smoothstep(-.15,.05,p.y);
 float A=6.2832*h1(s+6.);vec2 o=mat2(cos(A),sin(A),-sin(A),cos(A))*aQ;vQ=aQ;c.xyz+=(uCamM[0].xyz*o.x+uCamM[1].xyz*o.y)*r;vP=c.xyz;gl_Position=vA<.004?vec4(9.,9.,9.,1.):uVP*vec4(c.xyz,1.);}`;
const FS_BOWSP=G_FLEET+`in vec2 vQ;in vec3 vP;in float vA;flat in vec2 vS;uniform sampler2D uPuf;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vQ);if(r>1.)discard;int k=int(vS.x)&3;vec4 w=textureLod(uPuf,(clamp(vQ*.72,-.98,.98)*.5+.5+vec2(k&1,k>>1))*.5,1.5);float a=vS.y>.5?1.-r*r:w.x*smoothstep(1.,.5,r);a*=vA;if(a<.003)discard;
 vec3 V=normalize(vP-uEye);float ds=length(vP-uEye),cs=mix(1.,lvSun(vP.xz),.9)*uSunK;vec3 c=vec3(.80,.86,.90)*(SKYL*1.05+HORL*.35)+SUNL*.42*cs*(.75+.5*pow(max(0.,dot(V,uSun)),4.));c=air(c,vP,ds);oC=vec4(c*a,a);oV=vec4(0.);}`;
const BOWSP={
 // kind: half width of the roll, size, strength, period of the swell (s), number of puffs
 KINDS:{white:[2.6,2.1,.95,8.2,300],box:[2.8,2.2,1,7.1,300],tanker:[2.6,1.7,.8,6.3,220],tug:[1.1,.75,.8,3.4,120],fisher:[.7,.5,.7,3.1,90],sail:[.5,.42,.6,3.3,70]},
 draw(L,f,base,M4,far){const g=gl;this.p||=new Prog('bowsp',FS_BOWSP,VS_BOWSP);if(!this.va){this.va=g.createVertexArray();g.bindVertexArray(this.va);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);}
  this.p.use({...base,uPuf:sprayPuff()});g.bindVertexArray(this.va);const st=OSEA.state(f).A[0];
  for(const o of L){const k=this.KINDS[o.row[0]];if(!k||far(o)>420)continue;const P=o.P,dx=P.p[0]+P.d[0]*o.K.L*.5-base.uEye[0],dz=P.p[2]+P.d[2]*o.K.L*.5-base.uEye[2],d=Math.hypot(dx,dz),n=Math.round(k[4]*sstep(520,300,d));if(n<4)continue;this.p.use({uM:M4(o),uBw:[o.K.L,k[0],k[1]*mix(.8,1.25,sstep(.6,1.2,st)),k[2]*sstep(.4,.9,st)],uBq:[P.v*30,k[3],o.K.L*1.7,.34]});g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n);}
  g.bindVertexArray(null);}};
