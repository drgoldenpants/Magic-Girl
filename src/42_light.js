// ---------- shared light of the journey: contact shading, sun shafts, light round near edges, a quiet glow of the sun ----------
// Works on the light of the finished scene, before the grade; the film with cuts never comes here. Everything is a function of the picture alone.
// The table to tune it. ao: strength of the contact shading, r: its reach in units of the world, far: where it ends | sun: direction in the world, ray: strength of the shafts, th: light from which the sky throws them, c: their colour
// mv: pictures' worth of movement in the stored one, where a world adds up several short exposures | rim: light from the bright background round her outline, near: the same round everything nearer than this (0: only her), glow: quiet halo of the sun
const LIGHTS={
 T:{ao:.55,r:1.1,far:260,rim:.51,near:9},   // as beside the train (I)
 A:{sun:()=>azel(0,16.2),ray:.30,th:1.1,c:[1,.86,.74],rim:.58,glow:.05},
 B:{ao:0,rim:.37},
 C:{ao:.5,r:1.2,far:160,mv:2,sun:()=>V.norm([.35,.62,-.70]),ray:.16,th:.9,c:[1,.92,.80],rim:.44,glow:.03},
 D:{ao:.6,r:2.2,far:320,rim:.37},
 E:{ao:.55,r:5,far:900,rim:.41},
 F:{ao:.45,r:1.6,far:120,rim:.51},
 G:{sun:()=>azel(0,16.2),ray:.30,th:1.1,c:[1,.86,.74],rim:.58,glow:.05},
 H:{rim:.54,glow:.03},
 I:{ao:.55,r:1.1,far:260,rim:.51,near:9},
 V:{ao:.55,r:1.1,far:260,rim:.51,near:9},   // the same valley (38l_canopy.js)
 J:{sun:()=>skyDir(47,5),ray:.34,th:.30,c:[1,.84,.70],rim:.51,glow:.04},
 K:{ao:.5,r:1.1,far:160,mv:12,sun:()=>SUNS.K(),ray:.14,th:1.0,c:[1,.95,.82],rim:.41},
 L:{ao:.40,r:.9,far:60,lift:[.002,.007,.018,1.2],rim:.58},
 M:{sun:()=>skyDir(25.2,8),ray:.32,th:.30,c:[1,.82,.62],rim:.54,glow:.05},
 N:{rim:.51,glow:.02},
 Z:{ao:.5,r:1.1,far:120,rim:.40}};
// how much light is kept out by what stands close by: rays of the half-size picture over the depth, the same pattern in every picture
const FS_LAO=`in vec2 uv;uniform sampler2D uD;uniform vec2 uPx,uK;uniform float uR,uFar;out vec4 o;
float dz(vec2 p){return texture(uD,p).z;}vec3 at(vec2 p,float z){return vec3((p*2.-1.)*uK*z,-z);}
void main(){float z=dz(uv);if(z<=0.||z>uFar){o=vec4(1.,z,0.,1.);return;}vec3 P=at(uv,z);float l=dz(uv-vec2(uPx.x,0.)),r=dz(uv+vec2(uPx.x,0.)),d=dz(uv-vec2(0.,uPx.y)),u=dz(uv+vec2(0.,uPx.y));
 vec3 X=(abs(l-z)<abs(r-z)&&l>0.)||r<=0.?P-at(uv-vec2(uPx.x,0.),l):at(uv+vec2(uPx.x,0.),r)-P,Y=(abs(d-z)<abs(u-z)&&d>0.)||u<=0.?P-at(uv-vec2(0.,uPx.y),d):at(uv+vec2(0.,uPx.y),u)-P;vec3 N=normalize(cross(X,Y));
 float R=max(uR,z*.035),a=float((int(gl_FragCoord.x)&3)*4+(int(gl_FragCoord.y)&3)),h=fract(a*.618034)*6.2832,s=0.;vec2 q=min(R/(z*uK),vec2(.16)*vec2(uK.y/uK.x,1.));
 for(int i=0;i<10;i++){float t=(float(i)+.5+.45*fract(a*.7548))/10.5,g=h+float(i)*2.39996;vec2 p=uv+vec2(cos(g),sin(g))*q*t*.5;float w=dz(p);if(w<=0.)continue;vec3 v=at(p,w)-P;float e=length(v);s+=max(dot(v,N)/max(e,1e-3)-.12-.004*z/R,0.)*(1.-smoothstep(R*.5,R*1.6,e));}
 o=vec4(1.-min(s/10.*2.6,1.)*(1.-smoothstep(uFar*.55,uFar,z)),z,0.,1.);}`;
// smoothed along surfaces only (uS: one step)
const FS_LAOB=`in vec2 uv;uniform sampler2D uC;uniform vec2 uS;out vec4 o;void main(){vec4 c=texture(uC,uv);float s=c.r*2.,w=2.;if(c.g>0.)for(int i=-3;i<=3;i++){if(i==0)continue;vec4 e=texture(uC,uv+uS*float(i));float k=exp(-abs(e.g-c.g)/(.035*c.g+.02))*(1.-.18*abs(float(i)))*step(1e-4,e.g);s+=e.r*k*2.;w+=k*2.;}o=vec4(s/w,c.gba);}`;
// shade is never black: it keeps the colour of what it lies on. Where the world rushes by, it is weaker, its edges are not smeared with it
const FS_LAOC=`in vec2 uv;uniform sampler2D uC,uA,uD;uniform vec2 uRes;uniform vec2 uK;uniform vec4 uLift;out vec4 o;void main(){vec3 c=texture(uC,uv).rgb;vec4 v=texture(uD,uv);float z=v.z,a=0.,w=1e-5;vec2 h=1./vec2(textureSize(uA,0));
 for(int i=0;i<4;i++){vec2 e=texture(uA,uv+h*(vec2(i&1,i>>1)-.5)).rg;float k=exp(-abs(e.g-z)/(.05*z+.02))+1e-4;a+=e.r*k;w+=k;}a=z>0.?a/w:1.;a=mix(1.,a,uK.x*(1.-.94*smoothstep(4.,46.,length(v.xy*uRes)*uK.y*720./uRes.y)));c*=a;
 // light from everywhere for what would sink into black (uLift: its colour, how much): the drawing in it comes out, bright things stay as they are. Not by the depth: the picture is blurred by the motion, the depth is not, its edges would show
 if(uLift.a>0.){float l=dot(c,vec3(.3,.5,.2));c=c*(1.+uLift.a*exp(-l/.07))+uLift.rgb*exp(-l/.05);}o=vec4(c,1.);}`;
// quarter size: rgb light of what lies behind, a: how much of it is free (not her, not near things)
const FS_LBG=`in vec2 uv;uniform sampler2D uC,uF,uD;uniform float uNear,uCap;uniform vec2 uPx;out vec4 o;void main(){vec4 s=vec4(0.);for(int i=0;i<4;i++){vec2 p=uv+uPx*(vec2(i&1,i>>1)-.5)*.5;float f=1.-texture(uF,p).a,z=texture(uD,p).z;if(uNear>0.&&z>0.)f*=smoothstep(uNear*.8,uNear*1.3,z);s+=vec4(min(texture(uC,p).rgb,vec3(uCap))*f,f);}o=s*.25;}`;
const FS_LGA=`in vec2 uv;uniform sampler2D uC;uniform vec2 uS;out vec4 o;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-5;i<=5;i++){float k=exp(-float(i*i)*.09);s+=texture(uC,uv+uS*float(i))*k;w+=k;}o=s/w;}`;
// what of the sky is bright enough round the sun, then twice drawn out away from it: each step nearer to it by the same share, so that the second pass closes the gaps of the first exactly
const FS_LMASK=`in vec2 uv;uniform sampler2D uC,uD;uniform vec2 uSun;uniform float uTh,uAsp;out vec4 o;void main(){vec4 c=texture(uC,uv);float z=texture(uD,uv).z,l=dot(c.rgb,vec3(.3,.5,.2))*step(.02,c.a);l=smoothstep(uTh,uTh*2.6,l)*(z>0.?smoothstep(150.,900.,z):1.);vec2 d=(uv-uSun)*vec2(uAsp,1.);vec2 e=min(uv,1.-uv);o=vec4(l*exp(-dot(d,d)*4.)*smoothstep(0.,.03,min(e.x,e.y)));}`;
const FS_LRAY=`in vec2 uv;uniform sampler2D uC;uniform vec2 uSun;uniform float uL;out vec4 o;void main(){float s=0.,w=0.,q=1.;for(int i=0;i<12;i++,q*=uL){float k=1.-.05*float(i)*step(uL,.95);vec2 p=uSun+(uv-uSun)*q;s+=(min(p.x,p.y)<0.||max(p.x,p.y)>1.?0.:texture(uC,p).r)*k;w+=k;}o=vec4(s/w);}`;
const FS_LADD=`in vec2 uv;uniform sampler2D uC,uF,uD,uB,uR,uM;uniform vec2 uSun;uniform vec3 uCol;uniform vec4 uK;uniform float uAsp,uNear;out vec4 o;void main(){vec3 c=texture(uC,uv).rgb;float f=texture(uF,uv).a,z=texture(uD,uv).z,n=f;if(uNear>0.&&z>0.)n=max(n,1.-smoothstep(uNear*.8,uNear*1.3,z));
 // (weaker where the background rushes by: clouds flying past would make it flash)
 // light creeps round an edge from behind: strongest at the edge, only where behind it is brighter than the edge itself
 if(uK.y>0.&&n>.01){vec4 b=texture(uB,uv);if(b.a>.004){vec3 l=b.rgb/b.a;float e=smoothstep(.03,.50,b.a),g=max(dot(l,vec3(.3,.5,.2))-dot(c,vec3(.3,.5,.2)),0.);c+=l*(g/(g+.35))*e*n*uK.y*(1.-.8*smoothstep(10.,60.,length(texture(uD,uv).xy*vec2(1280.,720.))*uK.w))*(.35+.65*clamp(c/(max(c.r,max(c.g,c.b))+.02),0.,1.));}}
 if(uK.x>0.){float r=texture(uR,uv).r,s=0.;vec2 d=(uv-uSun)*vec2(uAsp,1.);float l=length(d);c+=uCol*r*uK.x*(1.-.55*f)*exp(-l*.8);if(uK.z>0.){for(int i=0;i<9;i++)s+=texture(uM,uSun+vec2(float(i%3)-1.,float(i/3)-1.)*vec2(.022/uAsp,.022)).r;c+=uCol*(s/9.)*uK.z*(exp(-l*3.2)+.8*exp(-l*11.));}}
 o=vec4(c,1.);}`;
const JLIGHT={
 on:1,p:{},t:{},
 prog(k,s){return this.p[k]||=new Prog(k,s);},rt(k,q){return this.t[k]||=new RT(W>>q,H>>q,1);},
 // where the sun of world k stands in picture n: u, v from below, and how much of it counts (0: behind the camera)
 sun(L,leg,n){if(!L.sun)return null;const J=journeyFlight(leg),i=clamp(Math.round(n-J.a),0,J.N),k=LEGS[leg].k,l=LEGS[leg],F=CAMS[k](clamp(l.a+n-J.a,l.a,l.b-.01)).F,d=M.dir(M.invRigid(J.w[i]),L.sun());if(d[2]>-.12)return null;const u=d[0]/-d[2]*F/ASP*.5+.5,v=d[1]/-d[2]*F*.5+.5,out=Math.hypot(max(abs(u-.5)-.5,0)*ASP,max(abs(v-.5)-.5,0));return{at:[u,v],w:sstep(-.12,-.4,d[2])*(1-.55*sstep(0,.35,out))*(1-sstep(.35,1.1,out))};},
 // before the clouds of the links and before her: only what stands in the world
 ground(cur,nxt){const L=LIGHTS[this.k];if(!this.on||!L||!L.ao||this.k==='L'&&!LWOOD.own)return[cur,nxt];const D=POST.dep||POST.env.tex[1],F=this.F,a=this.rt('a',1),b=this.rt('b',1),K=[ASP/F,1/F];gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  a.bind();fsq(this.prog('lao',FS_LAO),{uD:D,uPx:[2/W,2/H],uK:K,uR:L.r,uFar:L.far});b.bind();fsq(this.prog('laob',FS_LAOB),{uC:a.tex[0],uS:[2/W,0]});a.bind();fsq(this.p.laob,{uC:b.tex[0],uS:[0,2/H]});
  nxt.bind();fsq(this.prog('laoc',FS_LAOC),{uC:cur.tex[0],uA:a.tex[0],uD:D,uRes:[W,H],uK:[L.ao*(this.k==='D'&&T1.cf>=COASTP.a?COASTP.open(T1.cf):1),L.mv||1],uLift:L.lift||[0,0,0,0]});return[nxt,cur];},
 // the finished scene with her in it. x: pictures from the change of a link: shafts and glow come in slowly behind it, else they would switch on where leaves or clouds part
 air(rt,leg,n,x){const L=LIGHTS[LEGS[leg].k];if(!this.on||!L||LEGS[leg].k==='L'&&!LWOOD.own)return rt;/* in her climb nothing of the land is near any more: the edges of far clouds, half sky half cloud, would pass for it and shine through the cloud she flies into */const near=LEGS[leg].id==='T2'&&x!=null&&x>-70?0:L.near||0,k=x==null?1:sstep(16,44,abs(x)),S=k>0?this.sun(L,leg,n):null,w=S?S.w*k:0,D=POST.dep||POST.env.tex[1],F=POST.fg.tex[0],bg=this.rt('bg',2),h=this.rt('h',2),g=this.rt('g',2),px=[4/W,4/H];gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  bg.bind();fsq(this.prog('lbg',FS_LBG),{uC:rt.tex[0],uF:F,uD:D,uNear:near,uPx:px,uCap:/* a flood light of the race close behind her head laid white mist over her hair */LEGS[leg].k==='F'?mix(1.2,6,n<7000?sstep(5480,5512,n):0):LEGS[leg].k==='E'?mix(6,1.2,sstep(5180,5230,n)):6});h.bind();fsq(this.prog('lga',FS_LGA),{uC:bg.tex[0],uS:[4/1280,0]});g.bind();fsq(this.p.lga,{uC:h.tex[0],uS:[0,4/720]});
  let ray=POST.black,mask=POST.black;if(w>.002){const m=this.rt('m',2),r=this.rt('r',2);m.bind();fsq(this.prog('lmask',FS_LMASK),{uC:bg.tex[0],uD:D,uSun:S.at,uTh:L.th,uAsp:ASP});h.bind();fsq(this.prog('lray',FS_LRAY),{uC:m.tex[0],uSun:S.at,uL:.885});r.bind();fsq(this.p.lray,{uC:h.tex[0],uSun:S.at,uL:Math.pow(.885,1/12)});ray=r.tex[0];mask=m.tex[0];}
  const o=this.rt('o',0);o.bind();fsq(this.prog('ladd',FS_LADD),{uC:rt.tex[0],uF:F,uD:D,uB:g.tex[0],uR:ray,uM:mask,uSun:S?S.at:[0,0],uCol:L.c||[1,1,1],uK:[w>.002?L.ray*w:0,(L.rim||0)*SEAMGRADE.rim(leg,n)*(LEGS[leg].id==='E2'?CUP.rim(n-JT().leg[leg].from):LEGS[leg].id==='W'?.35:LEGS[leg].id==='D'?COASTP.open(LEGS[leg].a+n-JT().leg[leg].from):1),(L.glow||0)*w,L.mv||1],uAsp:ASP,uNear:near});return o;}};
