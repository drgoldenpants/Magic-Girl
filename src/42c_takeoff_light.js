// ---------- light and wind of the take-off (scene T, 38d_takeoff.js): lights, seeds and dust that float round her, the light that gathers and is flung out ----------
// Her shadow is not here: the sun stands 6 degrees high, so it falls behind the eye.
// One hook: composite(..., TLIGHT.opts(f,cam,pcam,U)). Everything is a function of the picture; a particle has its own path and is there or not by degrees, never at once.
const TLIGHTK={float:1,near:1,gather:1,ring:.22};   // ring: weak, or it looks like pale dust that comes and goes again (207)
   // strengths to tune
const G_TPART=`uniform mat4 uVP,uPVP;uniform vec3 uEye,uHer,uHer0;uniform float uFr,uT,uAsp,uF,uFoc,uTm,uTm0,uPull,uPull0,uPx;
// where particle (iP: distance from the axis, angle, height it reaches, lag | iQ: four numbers of its own) is; m: time of the magic, g: how far the light has drawn together, f: picture
vec3 place(vec4 P,vec4 Q,float m,float g,float f,vec3 her){float a=max(m-P.w,0.),k=a*a/(a+26.),still=step(Q.w,.05),r=P.x,th=P.y+k*(.020+.020*Q.x)/(.45+r*.32);
 // the rising ones lie in the grass until the wind reaches them; the others hang in the morning air from the beginning
 float y=mix(.05+P.z*(1.-exp(-k*(.022+.026*Q.y))),.25+P.z*.9+k*.004,still);r*=1.-.20*(1.-exp(-k*.018))*(1.-still);
 vec3 c=vec3(cos(th)*r,y,sin(th)*r);float s=f*.03;c+=vec3(sin(s*(.7+Q.x)+Q.y*40.),.55*sin(s*(.5+Q.z)+Q.x*31.),cos(s*(.6+Q.y)+Q.z*37.))*(.05+.05*Q.z);
 // what hangs in the air goes slowly with the side wind, each at its own pace
 c+=still*vec3(-.0052*(.5+Q.x),.0016*(Q.z-.35),.0014*(Q.y-.5))*(f-7500.);
 vec3 h=her+vec3(0.,-.02,.55);c=mix(c,h+(c-h)*(.24+.2*Q.x),g*(1.-still)*smoothstep(3.6,.8,P.x));
 float b=max(f-7705.,0.);b*=b/(b+8.);/* seized by the wind, not gone at once */float o=9.*(1.-exp(-b*(.05+.05*Q.x)));vec2 e=c.xz/max(length(c.xz),.05);c.xz+=e*o*(.55+Q.y);c.y+=o*(.10+.34*Q.z)-.0016*b*b*(.3+Q.x);return c;}
`;
const VS_TPART=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;uniform float uFront;out vec2 vQ;out vec4 vC;flat out vec4 vK;
`+G_TPART+`void main(){vec3 c=place(iP,iQ,uTm,uPull,uFr,uHer),c0=place(iP,iQ,uTm0,uPull0,uFr-.45,uHer0);vec4 A=uVP*vec4(c,1.),B=uPVP*vec4(c0,1.);float d=A.w,her=uFoc;vK=vec4(0.);vQ=aB;vC=vec4(0.);gl_Position=vec4(2.,2.,2.,1.);
 if(d<.35||B.w<.2||(uFront>.5)!=(d<her))return;
 float seed=step(.90,iQ.w),R=mix(.0022+.0040*iQ.x*iQ.x,.010+.006*iQ.x,seed),px=uF/d;   // half heights of the picture a metre fills
 // out of focus: a soft spot that grows with the distance from the plane she is in; its light spreads over it
 float coc=min(.022*abs(1./d-1./her)*uF,.0115),r=mix(R*px,min(R*px,.013),seed),s=sqrt(r*r+coc*coc+uPx*uPx),near=smoothstep(.35,.9,d);
 vec2 a=A.xy/A.w*vec2(uAsp,1.),b=B.xy/B.w*vec2(uAsp,1.),v=(a-b)*.5*mix(.12,1.,smoothstep(1.,9.,uFr-7705.));/* as the eye starts they are not smeared away at once */if(uFr<7705.)v=(a-b)*.5;float l=length(v);if(l>.12){v*=.12/l;l=.12;}vec2 u=l>1e-5?v/l:vec2(1.,0.),n=vec2(-u.y,u.x),p=a+u*aB.x*(s+l)+n*aB.y*s;
 float age=max(uTm-iP.w,0.),on=mix(smoothstep(0.,22.,age),smoothstep(7500.,7512.,uFr+12.),step(iQ.w,.05)),off=1.-smoothstep(14.,46.,uFr-7705.-14.*iQ.y);
 float wide=pow(r/s,1.35)*s/(s+l*.7);vC=vec4(0.,0.,0.,on*off*near*wide*mix(1.,.17,step(iQ.w,.05)));/* the few that hang in the morning air are faint */vK=vec4(coc/s,seed,iQ.x,(s+l)/s);
 vec3 warm=vec3(1.,.60,.22),cool=vec3(1.,.86,.62);vec3 q=c-uHer;float g=exp(-dot(q,q)/2.2);vC.rgb=mix(mix(warm,cool,step(.6,iQ.y)*.8),vec3(.85,.72,.58),seed)*(.45+1.3*g*uPull+.75*iQ.z*iQ.z);
 gl_Position=vec4(p/vec2(uAsp,1.),0.,1.);vQ=vec2(aB.x*(s+l)/s,aB.y);vC.w*=d;vK.w=d;}`;
const FS_TPART=`in vec2 vQ;in vec4 vC;flat in vec4 vK;uniform sampler2D uD;uniform vec2 uRes;uniform float uAll,uEnd;out vec4 o;
void main(){float z=texture(uD,gl_FragCoord.xy/uRes).z,d=vK.w;if(z>0.&&z<d*.98)discard;vec2 q=vQ;float r=length(q);if(r>3.)discard;
 float sharp=exp(-r*r*5.),/* no hard rim: a flat disc before the dark trees looks like a lamp */disc=.26*exp(-r*r*2.6)*smoothstep(1.,.55,r),k=mix(sharp*1.4,disc,smoothstep(.55,.9,vK.x))*mix(1.,.42,smoothstep(.75,.97,vK.x));
 // a dandelion seed in focus: fine rays round a small heart
 if(vK.y>.5&&vK.x<.7){float a=atan(q.y,q.x);k=mix(smoothstep(1.,.75,r)*(.12+.46*pow(abs(cos(a*5.5+vK.z*9.)),6.)*smoothstep(0.,.3,r))+exp(-r*r*60.),k,smoothstep(.3,.7,vK.x));}
 vec3 c=vC.rgb*k*vC.w/d*uAll;o=vec4(c,0.);}`;
// the glow under the bristles, and the ring that runs out over the ground at the blast
const FS_TGLOW=G_CAM+`in vec2 uv;uniform sampler2D uD,uEn,uFn;uniform vec3 uHer;uniform vec4 uG,uQ;out vec4 o;void main(){vec3 d=camRay(uv);float z=texture(uD,uv).z;vec3 c=vec3(0.);
 if(uG.x>0.){vec3 h=uHer+vec3(0.,-.03,.62)-uEye;float t=dot(h,d),r=length(h-d*t);c+=vec3(1.,.66,.28)*uG.x*(.55*exp(-r*r/(uG.y*uG.y))+.14*exp(-r/(uG.y*2.2)))*(1.-.88*clamp(texture(uFn,uv).a,0.,1.))/(1.+2.2*max(texture(uEn,uv).r-.10,0.));/* not over the figures: laid on the black fur it turned tail and belly red; and bright petals are not burnt out by it */}   // no test against the depth: thin dust writes one too, and its grainy edge would show
 if(uQ.y>0.&&z>0.){vec3 p=uEye+d*z;float r=length(p.xz),x=(r-uQ.x)/uQ.z;c+=vec3(1.,.78,.46)*uQ.y*(exp(-x*x)+.35*exp(-max(-x,0.)*.8)*step(x,0.))*smoothstep(1.6,.2,p.y);}
 o=vec4(c,0.);}`;
const TLIGHT={
 // the time of the magic runs slow, fast, and stands almost still in the held breath
 time(f){const C=this.tc||=(()=>{const a=[0];for(let g=7596;g<7760;g++)a.push(a.at(-1)+sstep(7598,7626,g+.5)*(1-.95*sstep(7672,7692,g+.5))+.9*sstep(7705,7712,g+.5));return a;})(),x=clamp(f-7596,0,C.length-1.001),i=floor(x);return mix(C[i],C[i+1],x-i);},
 pull:f=>glide5(7680,7704,f)*(1-sstep(7705,7709,f)),
 make(){const R=rng(4207),I=[];for(let i=0;i<1500;i++){const near=i%5===0,r=near?1.6+R()*2.6:.5+Math.pow(R(),.75)*5.5,a=near?PI/2+(R()-.5)*1.5:R()*2*PI;I.push(r,a,.35+3.1*Math.pow(R(),1.1),r*7+R()*26,R(),R(),R(),R());}
  this.m=new Mesh([-1,-1,1,-1,-1,1,1,1],[2],[0,1,2,2,1,3],I,[4,4]);this.p=new Prog('tpart',FS_TPART,VS_TPART);this.g=new Prog('tglow',FS_TGLOW);},
 parts(rt,f,cam,pc,U,front){rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);blendAdd();const h=EYEBACK.by(TAKEOFF.pos(f),TAKEOFF.her(f),cam),h0=EYEBACK.by(TAKEOFF.pos(f-.45),TAKEOFF.her(f-.45),pc),foc=-M.pt(cam.view,V.add(h,[0,.25,0]))[2];
  this.p.use({uVP:cam.vp,uPVP:pc.vp,uEye:cam.pos,uHer:h,uHer0:h0,uFr:f,uT:f/FPS,uAsp:ASP,uF:cam.F,uFoc:max(foc,.8),uTm:this.time(f),uTm0:this.time(f-.45),uPull:this.pull(f),uPull0:this.pull(f-.45),uPx:1.1/H*1,uFront:front?1:0,uD:POST.env.tex[1],uRes:[W,H],uAll:(front?TLIGHTK.near:TLIGHTK.float)*3.2});
  this.m.draw();gl.bindVertexArray(null);gl.disable(gl.BLEND);},
 opts(f,cam,pc,U){if(!JOURNEY||f>7790)return{};if(!this.m)this.make();return{
  over:rt=>{rt.bind();gl.disable(gl.DEPTH_TEST);const p=this.pull(f),m=sstep(7604,7672,f)*(1-sstep(7705,7711,f)),b=f-7705,q=b>0?sstep(0,2.5,b)*Math.exp(-b/9)*(1-sstep(26,40,b)):0;
    if(m>0||q>0){rt.bind();blendAdd();fsq(this.g,{...camU(cam,pc,f/FPS),uD:POST.env.tex[1],uEn:POST.env.tex[0],uFn:POST.fg.tex[0],uHer:EYEBACK.by(TAKEOFF.pos(f),TAKEOFF.her(f),cam),uG:[TLIGHTK.gather*m*(.55+1.0*p),mix(.55,.24,p),0,0],uQ:[.5+max(b,0)*1.1,q*1.1*TLIGHTK.ring*(1-sstep(.6,3.4,b)),.5+max(b,0)*.9,0]});gl.disable(gl.BLEND);}
    this.parts(rt,f,cam,pc,U,false);},
  post:rt=>this.parts(rt,f,cam,pc,U,true)};}};
