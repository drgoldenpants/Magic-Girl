// ---------- hot air behind engines: what lies behind it trembles ----------
// HAZE.draw(cam, A, B, rA, rB, k, f): a tapering tube of hot air from A (radius rA) to B (radius rB), strength k (part of the picture height). Draws into SCENES.S.rt what S.rt already holds, shifted
const HAZE={pr:null,
 draw(cam,A,B,rA,rB,k,f){if(k<=0)return;const S=SCENES.S;if(!this.pr)this.pr=new Prog('haze',G_NOISE+`in vec2 uv;uniform sampler2D uTex;uniform vec4 uA,uB;uniform float uK,uFr,uAsp;out vec4 oC;
void main(){vec2 sc=vec2(uAsp,1.),p=uv*sc,a=uA.xy*sc,b=uB.xy*sc,e=b-a;float h=clamp(dot(p-a,e)/max(dot(e,e),1e-6),0.,1.),r=mix(uA.w,uB.w,h),d=length(p-a-e*h)/max(r,1e-5);if(d>1.)discard;
 vec2 dir=normalize(e+1e-6),q=vec2(dot(p-a,dir),dot(p-a,vec2(-dir.y,dir.x)))/max(r,.004);
 vec2 o=vec2(n2(q*vec2(1.7,3.1)-vec2(uFr*.55,0.))-.5,n2(q*vec2(2.3,2.7)-vec2(uFr*.71,3.7))-.5)+.5*vec2(n2(q*7.-vec2(uFr*1.3,1.))-.5,n2(q*7.-vec2(uFr*1.1,9.))-.5);
 float w=(1.-d*d)*(1.-d*d)*smoothstep(0.,.08,h)*(1.-h*h);oC=vec4(texture(uTex,uv+o*uK*w/sc).rgb,1.);gl_FragDepth=clamp(mix(uA.z,uB.z,h),0.,.999999);}`);
  // ends on the screen: uv, depth a little in front of the axis, radius in picture heights
  const end=(P,r)=>{const m=cam.vp,q=[0,1,2,3].map(i=>m[i]*P[0]+m[4+i]*P[1]+m[8+i]*P[2]+m[12+i]);return q[3]<.2?null:[q[0]/q[3]*.5+.5,q[1]/q[3]*.5+.5,q[2]/q[3]*.5+.5,min(.35,r*cam.F*.5/q[3])];};
  const a=end(A,rA),b=end(B,rB);if(!a||!b)return;
  S.rt.resolve();S.rt.bind();gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
  fsq(this.pr,{uTex:S.rt.tex[0],uA:a,uB:b,uK:k,uFr:f,uAsp:W/H});gl.drawBuffers(S.rt.at);}};
