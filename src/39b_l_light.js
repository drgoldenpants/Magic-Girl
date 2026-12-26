// ---------- the city: the light of the streets. Every lamp, shop window, stall and parasol lamp throws its light on the ground with its real fall-off; it is worked out
// once into two maps: the whole city (1.5 m) and the walking street (12.5 cm, with the shadows of what stands in it). Everything in the street is lit from these maps, so that
// there are islands of light with dark ground between them. The lamps themselves are points of light of their true size: small ones far off get fainter, not larger. ----------
const CLITE=(()=>{
const CAN=[44,736,32,464],FINE_=8,COARSE=1.5;   // the walking street: x, z, width, length (m), texels a metre
let src=[],occ=[];
// a lamp: place, height over the ground, light on the ground right below it, reach
const point=(x,z,h,c,R=h*4)=>src.push([x,z,h,R, c[0],c[1],c[2],0, 0,0]);
// a lit window: foot of the wall, the way it looks, width, height of the light, colour, reach
const pane=(x,z,nx,nz,w,H,c,R=8)=>src.push([x,z,H,R, c[0],c[1],c[2],w, nx,nz]);
// what throws shadows in the walking street: a body from the ground (H its height) or a cover on a pole (H negative: height of the cover), k: how much light it stops
const block=(x,z,r,H,k=1)=>occ.push([x,z,r,H,k]);
const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;uniform vec4 uA,uB,uV;out vec2 vP;void main(){vP=uA.xy+aQ*uA.w;gl_Position=vec4((vP-uV.xy)*uV.zw*2.-1.,0.,1.);}`;
const FS=`in vec2 vP;uniform vec4 uA,uB;uniform vec2 uN;uniform vec4 uO[40];uniform float uK[40];uniform int uM;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
void main(){vec2 q=vP-uA.xy;float h=uA.z,R=uA.w,d2=dot(q,q),e,cut=max(0.,1.-d2*d2/(R*R*R*R));cut*=cut;vec2 to=-q/max(sqrt(d2),.05);if(cut<=0.)discard;
 if(uB.w<=0.){e=pow(1.+d2/(h*h),-1.3);
  for(int i=0;i<uM;i++){vec4 c=uO[i];vec2 a=c.xy-uA.xy;float w,s,b=0.;
   if(c.w<0.){// a cover at height -c.w: its shadow is drawn out from the lamp
     float H=-c.w;if(H<h*.97){s=1.-H/h;w=.05+.10*H*sqrt(d2)/h*.25;b=1.-smoothstep(c.z-w,c.z+w,length(q*s-a));}}
   else{float D2=max(d2,1e-3),t=clamp(dot(a,q)/D2,0.,1.);w=.03+.05*(1.-t)*sqrt(D2);float dist=length(q*t-a),top=h*(1.-t);b=(1.-smoothstep(c.z-w,c.z+w,dist))*(1.-smoothstep(c.w-.12,c.w+.12,top));b*=step(.0004,dot(a,a)-c.z*c.z*.5);}
   e*=1.-b*uK[i];}}
 else{vec2 n=uN,t=vec2(n.y,-n.x);float b=dot(q,n),a=dot(q,t),w=uB.w*.5;b=max(b,0.02)*step(0.,b);if(b<=0.)discard;e=(1.-b/sqrt(b*b+h*h))*(atan((w-a)/b)+atan((w+a)/b))/3.1416;to=-n;}
 e*=cut;vec3 c=uB.rgb*e;float l=dot(c,vec3(.3,.55,.15));o0=vec4(c,l);o1=vec4(to*l*min(1.,sqrt(d2)/h),l,l);}`;
// light at a place of the ground (rgb), and from where it comes: xy towards it, z how one-sided
const GLSL=`uniform sampler2D uSL,uSLd,uSC,uSCd;uniform vec4 uSB,uSD;
float slW(vec2 p){vec2 c=(p-uSD.xy)*uSD.zw,e=min(c,1.-c)/uSD.zw;return smoothstep(.1,1.4,min(e.x,e.y));}
vec3 lampsAt(vec2 p){return mix(texture(uSL,(p-uSB.xy)*uSB.zw).rgb,texture(uSC,(p-uSD.xy)*uSD.zw).rgb,slW(p));}
vec3 lampsFrom(vec2 p){vec4 d=mix(texture(uSLd,(p-uSB.xy)*uSB.zw),texture(uSCd,(p-uSD.xy)*uSD.zw),slW(p));vec2 g=d.xy/max(d.z,1e-4);float l=length(g);return vec3(g/max(l,1e-3),min(l,1.));}
// the light of the lamps on something that stands in the street: n its normal, hg its height over the ground (lamps hang at about 4.5 m)
vec3 lampsOn(vec3 n,vec2 p,float hg){vec3 e=lampsAt(p),f=lampsFrom(p);float side=.42+.58*dot(n.xz,f.xy)*f.z,up=max(n.y,0.),dn=max(-n.y,0.);
 float a=side*(1.-abs(n.y))+up*(1.-.75*smoothstep(3.6,5.2,hg))+dn*.22;return e*max(a,.10)*exp(-max(hg-4.5,0.)*.16);}
`;
let T=null,quad_=null,prog=null;
function draw(tex,box,list,shade){gl.bindVertexArray(quad_);prog.use({uV:[box[0],box[1],1/box[2],1/box[3]]});
 const O=new Float32Array(160),K=new Float32Array(40);for(const s of list){let m=0;if(shade&&!s[7]){const near=[];for(const c of occ){const d=Math.hypot(c[0]-s[0],c[1]-s[1]);if(d<s[3]*.8+c[2]&&abs(c[3])<s[2]*(c[3]<0?.97:3))near.push([d,c]);}near.sort((a,b)=>a[0]-b[0]);for(const[d,c]of near.slice(0,40)){O.set(c.slice(0,4),m*4);K[m]=c[4];m++;}}
  prog.use({uA:s.slice(0,4),uB:s.slice(4,8),uN:s.slice(8,10),uO:O,uK:K,uM:m});gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}}
function bake(){const c=CITY,B=[c.X0,c.Z0,c.X1-c.X0,c.Z1-c.Z0];
 if(!T){prog=new Prog('clite',FS,VS);quad_=gl.createVertexArray();gl.bindVertexArray(quad_);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
  T={a:new RT(Math.ceil(B[2]/COARSE),Math.ceil(B[3]/COARSE),2,{mips:true}),b:new RT(CAN[2]*FINE_,CAN[3]*FINE_,2,{mips:true})};}
 const on=[gl.DEPTH_TEST,gl.CULL_FACE,gl.BLEND].map(k=>[k,gl.isEnabled(k)]),vp=gl.getParameter(gl.VIEWPORT);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 T.a.bind([0,0,0,0]);draw(T.a,B,src,false);T.b.bind([0,0,0,0]);draw(T.b,CAN,src.filter(s=>s[0]+s[3]>CAN[0]&&s[0]-s[3]<CAN[0]+CAN[2]&&s[1]+s[3]>CAN[1]&&s[1]-s[3]<CAN[1]+CAN[3]),true);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 for(const t of[...T.a.tex,...T.b.tex]){gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);}
 api.u={uSL:T.a.tex[0],uSLd:T.a.tex[1],uSC:T.b.tex[0],uSCd:T.b.tex[1],uSB:[B[0],B[1],1/B[2],1/B[3]],uSD:[CAN[0],CAN[1],1/CAN[2],1/CAN[3]]};gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(...vp);for(const[k,v]of on)v?gl.enable(k):gl.disable(k);}
const clear=()=>{src=[];occ=[];};
// ---- points of light and the glow of the damp air round them. k = 0: a light (its radius is .16 of the number given); 1: glow of the air
const VS_H=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 vQ;out vec3 vC;out vec3 vP;flat out float vK;flat out vec2 vS;uniform mat4 uCamM;uniform float uF,uH;
void main(){vec3 d=uEye-iA.xyz;float l=length(d);vec3 right=uCamM[0].xyz,up=uCamM[1].xyz;float m=uF*uH*.5/max(l,.1),r=iA.w,dim=1.;vS=vec2(1.);
 if(iB.w<.5){// a lamp is many times brighter than white: it keeps its brightness down to about a third of a pixel and only then grows fainter
  float px=.16*iA.w*m,core=max(px,1.15);dim=.80*min(1.,3.4*px*px/(core*core))*exp(-l*.00016);vS=vec2(core*3.+2.2,core);r=vS.x/m;}
 else{float px=r*m;dim=.42*smoothstep(2.,7.,px)*smoothstep(iA.w*.6,iA.w*2.5,l)*exp(-l*.0022);}
 vec3 p=iA.xyz+(right*aQ.x+up*aQ.y)*r+d/l*min(iB.w<.5?.30:1.2,l*.3);vQ=aQ;vC=iB.rgb*dim;vK=iB.w;vP=p;gl_Position=uVP*vec4(p,1.);if(dim<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const FS_H=`in vec2 vQ;in vec3 vC;in vec3 vP;flat in float vK;flat in vec2 vS;void main(){if(vP.y<uClip)discard;float r=dot(vQ,vQ);if(r>1.)discard;float a;
 if(vK<.5){float p=sqrt(r)*vS.x,c=vS.y;a=mix(exp(-p*p/(1.05*c*c)),1.-smoothstep(c-.7,c+.7,p),smoothstep(1.1,2.6,c));a+=.075*(1.-r)*(1.-r)*(1.-r)*min(1.,2.5/c);}
 else{a=(1.-r);a=a*a*a;}
 o=vec4(vC*a,0.);vel=vec4(0.);}`;
// colours of the light: street lamps, lanterns with a flame, bulbs, shop windows warm and cool
const LC={lamp:[1.0,.66,.33],flame:[1.0,.50,.19],bulb:[1.0,.72,.40],shop:[1.0,.80,.56],cool:[.74,.90,1.0]};
const api={LC,point,pane,block,bake,clear,GLSL,VS_H,FS_H,u:{},src:()=>src};
return api;})();
