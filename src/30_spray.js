// ---------- spray: droplets and mist torn off the water, a pure function of the frame ----------
// Every drop is thrown once, at a birth frame that is fixed by the seed, from the place where the emitter is at that
// moment. A frame only evaluates the flight (drag and gravity) of the drops that are in the air, so any frame can be drawn on its own.
// four puffs of mist in one texture: density and the slope of its thickness, for shading
const FS_PUFF=G_NOISE+`in vec2 uv;out vec4 o;float s;
float th(vec2 p){vec2 w=vec2(fbm3(vec3(p*1.5+s,1.),4),fbm3(vec3(p*1.5+s,7.),4))-.47;float r=length(p+w*.75),b=fbm3(vec3(p*1.9+w*1.6+s*2.,3.),4)-.47;return clamp(1.-r*1.20+b*1.45,0.,1.)*smoothstep(1.,.66,length(p));}
void main(){vec2 p=fract(uv*2.)*2.-1.;ivec2 c=ivec2(uv*2.);s=float(c.x+c.y*2)*17.3+3.1;float h=th(p),e=.05;vec2 g=vec2(th(p+vec2(e,0.))-th(p-vec2(e,0.)),th(p+vec2(0.,e))-th(p-vec2(0.,e)))/(2.*e);vec2 n=-g/sqrt(1.+dot(g,g));o=vec4(smoothstep(.0,.62,h),n*.5+.5,h);}`;
function sprayPuff(n=512){if(sprayPuff.t)return sprayPuff.t;const t=new RT(n,n,1,{fmt:gl.RGBA8,mips:true});gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);t.bind();fsq(new Prog('puff',FS_PUFF),{});gl.bindTexture(gl.TEXTURE_2D,t.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return sprayPuff.t=t.tex[0];}
const VS_SPRAY=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;layout(location=3)in vec4 aC;uniform mat4 uVP,uPVP;uniform vec4 uScr;uniform float uShut;out vec2 vQ;out vec4 vC;out vec3 vP;flat out vec4 vE;
void main(){vec4 a=uVP*vec4(aA.xyz,1.),b=uPVP*vec4(aB.xyz,1.);vC=aC;vP=aA.xyz;vQ=aQ;vE=vec4(0.);if(a.w<.12||b.w<.05){gl_Position=vec4(9.,9.,9.,1.);return;}
 vec2 p=a.xy/a.w*uScr.xy,q=mix(p,b.xy/b.w*uScr.xy,uShut),d=p-q;float l=length(d),r=max(aA.w*uScr.z/a.w,uScr.w);if(l>420.)q=p-d*420./l,l=420.;d=l>.01?d/l:vec2(1.,0.);
 // pixels: capsule of radius r between q and p; the light of the drop is spread along the streak
 vec2 n=vec2(-d.y,d.x),c=mix(q-d*r,p+d*r,aQ.x*.5+.5)+n*r*aQ.y;vE=vec4(l/r,r,d);vC.x*=min(1.,aA.w*uScr.z/a.w/uScr.w)*pow(r/(r+l*.42),aC.y>.5?.55:.62);vC.x*=aC.y>.5?smoothstep(.35,1.05,a.w):smoothstep(.15,.5,a.w);gl_Position=vec4(c/uScr.xy,0.,1.);}`;
const FS_SPRAY=G_NOISE+`in vec2 vQ;in vec4 vC;in vec3 vP;flat in vec4 vE;uniform sampler2D uPuf;uniform vec3 uEye,uSun,uSpA,uSpL;uniform vec2 uSpP,uSdS;uniform vec3 uSpS;out vec4 o;
void main(){float h=vE.x*.5+1.,x=max(abs(vQ.x)*h-h+1.,0.),r=length(vec2(x,vQ.y));if(r>1.)discard;float a=1.-r*r;
 float li=1.;if(vC.y>.5){vec2 q=vec2(vQ.x*h,vQ.y);float s=vC.z*6.2832;mat2 R=mat2(cos(s),sin(s),-sin(s),cos(s));vec2 t=R*vec2(vQ.x,vQ.y);int k=int(vC.z*97.)&3;vec4 w=textureLod(uPuf,(clamp(t*.72,-.98,.98)*.5+.5+vec2(k&1,k>>1))*.5,max(0.,log2(180./max(vE.y,1.))));vec2 n=(w.yz*2.-1.)*R;n=vE.zw*n.x+vec2(-vE.w,vE.z)*n.y;a=w.x*smoothstep(1.,.55,r);li=clamp(.62+.50*n.y+.20*dot(n,uSdS),.0,1.2);}
 else a=pow(a,.8)*mix(1.,smoothstep(-1.,-.2,vQ.x)*smoothstep(1.,.5,vQ.x),min(1.,vE.x*.25));
 vec3 V=normalize(vP-uEye);float c=max(dot(V,uSun),0.);a*=vC.x;o=vec4(mix(uSpS,uSpA+uSpL*(uSpP.x+uSpP.y*pow(c,5.))*vC.w,li),1.)*a;}`;
class Spray{
 // emitters: {f0,f1, n: drops per frame, s(f): strength 0..1, at(f): [x,y,z], v(R,f): velocity in metres per frame, life, drag, size(R), a: opacity, k: 0 drop, 1 mist, warm, cl: drops that leave together as one jet, cw: how far they stray}
 constructor(ems,seed=5){sprayPuff();const R=rng(seed),L=[];for(const e of ems){const tot=Math.round(e.n*(e.f1-e.f0));let cv=null;for(let i=0;i<tot;i++){const b=e.f0+(i+R())/e.n,s=e.s?e.s(b):1,k=R();let v=e.v(R,b);if(e.cl){if(i%e.cl===0)cv=v;const q=e.cw==null?.22:e.cw,m=1+q*(R()-.6);v=[mix(cv[0]*m,v[0],q),mix(cv[1]*m*(.75+.35*R()),v[1],q*.6),mix(cv[2]*m,v[2],q)];}const z=e.size(R),w=R(),j=R(),li=e.life*(.55+.9*R()),p=e.at(b,R);if(k<s)L.push([b,li,p[0],p[1],p[2],v[0],v[1],v[2],(e.drag||.05)*(.6+.8*j),z,(e.a||1)*(.55+.45*w),e.k||0,j,e.warm==null?1:e.warm,e.grow||0]);}}
  L.sort((a,b)=>a[0]-b[0]);this.L=L;this.max=ems.reduce((m,e)=>max(m,e.life*1.45),1);
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  this.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);
  this.prog=Spray.p=Spray.p||new Prog('spray',FS_SPRAY,VS_SPRAY);this.d=new Float32Array(12*4096);}
 // kind: only drops or only mist; part: 0 all, 1 far half, 2 near half (split at distance z0 from the camera)
 draw(f,cam,pcam,o){const L=this.L,g=.0109,D=this.d;let lo=0,hi=L.length;while(lo<hi){const m=(lo+hi)>>1;if(L[m][0]<f-this.max)lo=m+1;else hi=m;}let n=0;
  const at=(q,t)=>{const k=q[8],e=1-exp(-k*t);return[q[2]+q[5]*e/k,q[3]+(q[6]+g/k)*e/k-g*t/k,q[4]+q[7]*e/k];};
  for(let i=lo;i<L.length&&L[i][0]<=f&&n<4096;i++){const q=L[i],a=f-q[0];if(a>=q[1]||o.k!=null&&o.k!==q[11])continue;const p=at(q,a),r=at(q,max(0,a-1));if(o.born&&a<1){const k=o.born*(1-a);for(let j=0;j<3;j++)r[j]-=k*(cam.pos[j]-pcam.pos[j]);}if(q[11]<.5&&p[1]<(o.y0||0)-.06)continue;
   if(o.part){const z=(p[0]-cam.pos[0])*-cam.w[8]+(p[1]-cam.pos[1])*-cam.w[9]+(p[2]-cam.pos[2])*-cam.w[10];if((z<o.z0)!==(o.part===2))continue;}
   const u=a/q[1],al=q[10]*(q[11]>.5?sstep(0,.18,u)*Math.pow(1-u,1.3):sstep(1,.55,u));D.set([p[0],p[1],p[2],q[9]+q[14]*a,r[0],r[1],r[2],0,al*(o.a==null?1:o.a),q[11],q[12],q[13]],n*12);n++;}
  if(!n)return 0;gl.disable(gl.DEPTH_TEST);blendPre();this.prog.use({uVP:cam.vp,uPVP:pcam.vp,uScr:[W/2,H/2,cam.F*H/2,.62*H/720],uShut:o.shut==null?.5:o.shut,uPuf:sprayPuff(),uSdS:sprayDir(cam,o.sun),uSpS:o.shade||o.amb.map(v=>v*.55),uEye:cam.pos,uSun:o.sun,uSpA:o.amb,uSpL:o.lit,uSpP:o.ph||[.35,1.4]});
  gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,D.subarray(0,n*12),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.bindVertexArray(null);gl.disable(gl.BLEND);return n;}
}

// direction of the light on the screen
const sprayDir=(cam,s)=>{const w=cam.w,x=s[0]*w[0]+s[1]*w[1]+s[2]*w[2],y=s[0]*w[4]+s[1]*w[5]+s[2]*w[6],l=Math.hypot(x,y)||1;return[x/l,y/l];};
