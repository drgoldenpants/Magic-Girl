// ---------- the one flight only: small heads and folds on the cloud of scene S, above all the soft deck she flies out over ----------
// Every cloud pixel of the scene knows its distance, so the relief is fixed to its place in the world: it grows as she nears it and does not swim.
// Drawn into SCENES.S.rt after the sky and before the airliner (from inside PLANE.draw, which the scene calls in every picture of its own).
const BILLOW={p:null,
 draw(f,U){const k=sstep(5075,5150,f);if(k<=0)return;const S=SCENES.S;if(!this.p)this.p=new Prog('billow',G_CAM+`in vec2 uv;uniform sampler2D uS,uV;uniform sampler3D uNoi;uniform vec3 uSun,uSunC,uShade;uniform float uK;layout(location=0)out vec4 oC;
float n(vec3 p,float fr){return textureLod(uNoi,mat3(.80,.36,-.48,-.48,.877,0.,.421,.19,.877)*p*fr,0.).b-.5;}
void main(){float D=texture(uV,uv).z;vec3 c=texture(uS,uv).rgb;if(D<=0.){oC=vec4(c,1.);return;}vec3 p=uEye+camRay(uv)*D;float px=D*2./(1.3*uRes.y),rel=0.,lit=0.,w=0.;
 // four sizes of heads; each is left out where it would be finer than a few pixels, and the biggest near the eye
 for(int i=0;i<4;i++){float fr=i==0?.016:i==1?.045:i==2?.125:.34,size=.13/fr,a=smoothstep(1.6,4.,size/px)*(1.-smoothstep(120.,320.,size/px))*(i==0?1.:i==1?.85:i==2?.65:.5);if(a<=0.)continue;
  float h=abs(n(p,fr)),hs=abs(n(p+uSun*size*.35,fr));rel+=a*(h-.11);lit+=a*(h-hs);w+=a;}
 if(w>0.){rel*=2.2/max(w,1.);lit*=3.2/max(w,1.);}
 float fade=uK*(1.-smoothstep(1400.,2600.,D)),L=dot(c,vec3(.3,.55,.15));
 vec3 o=c*(1.+clamp(rel,-.34,.30)*fade);o=mix(o,o*uShade,clamp(-lit,0.,.55)*fade);o+=uSunC*L*clamp(lit,0.,.6)*.22*fade;oC=vec4(o,1.);}`);
  const sk=S.sky(f);S.rt.resolve();S.rt.bind();gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  const l=Math.max(...sk.uShade,1e-3),tint=V.mix([1,1,1],V.mul(sk.uShade,1/l),.45);
  fsq(this.p,{...U,uS:S.rt.tex[0],uV:S.rt.tex[1],uNoi:NOISE3,uSun:sk.uSun,uSunC:sk.uSunC,uShade:tint,uK:k,uRes:[W,H]});gl.drawBuffers(S.rt.at);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);}};
{const draw=PLANE.draw;PLANE.draw=function(f,U,m,o){BILLOW.draw(f,U);draw.call(this,f,U,m,o);};}
