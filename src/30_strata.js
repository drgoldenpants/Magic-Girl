// ---------- layered sea cliffs: a tiling relief (beds, blocks, joints, shale) made once at start-up, shared by all ocean shots ----------
// uSt: slope along the wall, slope upwards (dh/ds, dh/dy, +-4), cavity light from all sides, light from above.  uSc: bed tone, stains, height, block tone
const STRATA_M=16; // metres per tile
const FS_STRATA0=G_NOISE+G_TILEN+`in vec2 uv;uniform vec4 uBed[64];uniform int uN;layout(location=0)out vec4 o;
// broken faces: every cell is a small tilted plane
float facet(vec2 u,ivec2 r,out float id){vec2 p=u*vec2(r);ivec2 c=ivec2(floor(p));float m=9.;vec2 dd=vec2(0.);ivec2 k=c;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 q=c+ivec2(i,j),w=((q%r)+r)%r;vec2 d=vec2(q)+.08+.84*h22(w)-p;float e=dot(d,d);if(e<m){m=e;dd=d;k=w;}}
 vec2 g=h22(k+811)*2.-1.;id=h12(k+377);return dot(dd,g)+.9*(id-.5);}
void main(){const float S=${STRATA_M.toFixed(1)};float w0=tf(uv+.13,ivec2(3,2),4)-.45,w1=tf(uv+.41,ivec2(9,7),4)-.45,w2=tf(uv+.77,ivec2(31,37),4)-.45;
 float y=mod(uv.y*S+.50*w0+.22*w1+.085*w2,S);int k=0;for(int i=0;i<uN;i++)if(y>=uBed[i].x)k=i;vec4 B=uBed[k];float f=y-B.x,g=B.y-f,hard=B.z,r=B.w;
 // blocks along the bed: uneven lengths, some fallen out
 float nb=max(3.,floor(S/(B.y*(1.2+3.4*fract(r*7.1))+.5)+.5));int N=int(nb);float x=fract(uv.x+r)*nb+nb/S*(.9*w1+.30*w2);float xi=floor(x);float dl=9.,dr=9.,id=0.;
 for(int j=-1;j<=2;j++){float c=xi+float(j);float b=c+.96*h12(ivec2((int(c)%N+N)%N,k*7+3));if(b<=x){if(x-b<dl){dl=x-b;id=c;}}else dr=min(dr,b-x);}
 float m=S/nb;dl*=m;dr*=m;int q=(int(id)%N+N)%N;float h1=h12(ivec2(q,k*13+5)),hb=h12(ivec2(q,k*13+77)),hc=h12(ivec2(q,k*13+177));
 float gone=step(.80,hb)*hard;
 float i0,i1,i2;vec2 fu=uv+vec2(.012*w1,.006*w1)+vec2(.004,.002)*w2;float F0=facet(fu,ivec2(9,17),i0),F1=facet(fu+.31,ivec2(24,46),i1),F2=facet(fu+.67,ivec2(66,120),i2);
 float step_=1.1*(tf(uv+vec2(.2,.6),ivec2(2,5),3)-.45); // groups of beds step out
 float h=step_+mix(-.06+.10*r,.12+.26*r,hard)+(h1-.5)*mix(.03,.24,hard)-gone*(.16+.25*hc)*smoothstep(.0,.05,min(f,g));
 float e=min(min(dl,dr),min(g*1.5,f))+.10*w2+.10*(i2-.5),R=.03+.10*hb;h-=mix(.3,1.,hard)*R*1.1*(1.-sqrt(1.-pow(clamp(1.-e/R,0.,1.),2.)));
 h+=mix(.10,.30,hard)*F0+mix(.07,.13,hard)*F1+.034*F2;
 // shale and the fine bedding inside the harder beds
 {float t=(y+.10*w1)/mix(.075,.19,hard)+.8*w2;float ti=floor(t),v=t-ti;float a=h12(ivec2(int(ti),int(floor(uv.x*17.+3.*w1))+k)),b=h12(ivec2(int(ti)+500,k*31));h+=mix(.060,.028,hard)*(a*.5+b-.7)*smoothstep(0.,.3,v)*smoothstep(1.,.75,v);}
 // joints through several beds
 {float jx=uv.x*6.+.45*(tf(uv+.3,ivec2(5,9),5)-.45)+.03*w2,ji=floor(jx),d=9.;for(int j=-1;j<=1;j++){int c=int(ji)+j;float b=float(c)+.1+.8*h12(ivec2((c%6+6)%6,991));d=min(d,abs(jx-b));}d*=S/6.;float w=.015+.12*pow(tf(uv+.9,ivec2(4,13),3),2.);float on=smoothstep(.40,.60,tf(uv+.55,ivec2(5,6),3));h-=(.26*smoothstep(w,.0,d)+.16*smoothstep(.7,0.,d))*on;}
 h+=.20*(tf(uv,ivec2(7,11),6)-.48);
 float st=tf(vec2(uv.x+.006*w1,uv.y*.5),ivec2(34,4),4);o=vec4(h,.5+.5*(r-.5)*1.2+.16*(h1-.5)+.12*(i0-.5)+.08*(i1-.5),st,hc);}`;
const FS_STRATA1=`in vec2 uv;uniform sampler2D uH;uniform float uPx;layout(location=0)out vec4 o;layout(location=1)out vec4 c;
float H(ivec2 p){ivec2 s=textureSize(uH,0);return texelFetch(uH,(p+s*4)%s,0).x;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 t=texelFetch(uH,p,0);float h=t.x;vec2 s=vec2(H(p+ivec2(1,0))-H(p-ivec2(1,0)),H(p+ivec2(0,1))-H(p-ivec2(0,1)))/(2.*uPx);
 float a=0.,u=0.,w=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)*.5236;vec2 d=vec2(cos(f),sin(f));float m=0.;for(int j=0;j<6;j++){float r=1.6*pow(1.95,float(j));ivec2 q=p+ivec2(floor(d*r+.5));m=max(m,(H(q)-h)/(r*uPx));}float sn=m/sqrt(1.+m*m);a+=sn;float k=max(0.,d.y+.25);u+=sn*k;w+=k;}
 o=vec4(clamp(s*.125+.5,0.,1.),1.-a/12.,1.-u/w);c=vec4(t.y,t.z,clamp(h*.6+.4,0.,1.),t.w);}`;
function strata(n=1024){if(strata.t)return strata.t;const R=rng(23),B=[];let y=0;while(y<STRATA_M-.25&&B.length<63){const hard=R()<.60?1:0;let t=hard?.14+1.05*Math.pow(R(),2.6):.10+.36*R();if(STRATA_M-y-t<.2)t=STRATA_M-y;B.push([y,t,hard,R()]);y+=t;}B[B.length-1][1]=STRATA_M-B[B.length-1][0];
 const b=new Float32Array(64*4);B.forEach((v,i)=>b.set(v,i*4));gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const h=new RT(n,n,1,{fmt:gl.RGBA32F});h.bind();const p=new Prog('strata0',FS_STRATA0);p.use();gl.uniform4fv(p.u.uBed.l,b);fsq(p,{uN:B.length});
 const f=gl.createFramebuffer(),t=[0,1].map(()=>{const x=tex2D(n,n,gl.RGBA8,{mips:true,repeat:true});const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return x;});
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.viewport(0,0,n,n);fsq(new Prog('strata1',FS_STRATA1),{uH:h.tex[0],uPx:STRATA_M/n});
 for(const x of t){gl.bindTexture(gl.TEXTURE_2D,x);gl.generateMipmap(gl.TEXTURE_2D);}gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);gl.deleteTexture(h.tex[0]);return strata.t={uSt:t[0],uSc:t[1]};}
// ---------- rock shader ----------
// materials (index in aA.x): uMs metres per tile of the fine and the coarse relief, uMd dark rock rgb + dip per metre x, uMl light rock rgb + dip per metre z, uMg grass on ledges, moss patches, height of the wet foot, relief strength
const G_CRAG=`uniform sampler2D uSt,uSc;uniform vec4 uMd[8],uMl[8],uMg[8];uniform float uUpO,uCav,uSof;uniform vec4 uMoP[3];uniform vec2 uMs[8],uRot[8],uRo2[8];uniform vec3 uGrA,uGrB,uMoss,uFoot,uSun,uSunC,uSkyC,uHorC,uSeaC,uHorD;
void cragLay(vec2 q,vec2 dx,vec2 dy,vec2 m,vec2 rt,vec2 r2,float w,vec3 T,vec3 U,inout vec3 g,inout vec2 L,inout vec4 C){float a=1./m.x,b=1./m.y;vec2 o=vec2(.37,.11);mat2 M=dot(rt,rt)>.5?mat2(rt.x,rt.y,-rt.y,rt.x):mat2(1.),K=dot(r2,r2)>.5?mat2(r2.x,r2.y,-r2.y,r2.x):mat2(1.);vec2 e=M*q,ex=M*dx*(1.+uSof),ey=M*dy*(1.+uSof);
 vec2 u=K*q*b+o,ux=K*dx*b*(1.+uSof*2.5),uy=K*dy*b*(1.+uSof*2.5);vec4 s=textureGrad(uSt,e*a,ex*a,ey*a),t=textureGrad(uSt,u,ux,uy);vec2 k=((s.xy-.5)*M*.95+(t.xy-.5)*K*.80)*8.;g+=w*(T*k.x+U*k.y);L+=w*vec2(s.z*mix(1.,t.z,.85),s.w*mix(1.,t.w,.85));C+=w*(textureGrad(uSc,e*a,ex*a,ey*a)*.5+textureGrad(uSc,u,ux,uy)*.5);}
uniform vec2 uPln;uniform vec4 uFin,uMoN;vec3 crag(vec3 p,vec3 N,float mAO,int mi,float grass,float lit,float ds){vec4 Md=uMd[mi],Ml=uMl[mi],Mg=uMg[mi];vec2 r1=uRot[mi],r2=uRo2[mi];float kl=uPln.y>0.?smoothstep(uPln.y*.85,uPln.y*1.15,p.y):1.;float wv=n3(p*vec3(.035,.02,.035)),y=p.y+Md.w*p.x+Ml.w*p.z+3.2*(wv-.5);
 vec2 a=abs(N.xz);float wx=smoothstep(.36,.64,a.x/(a.x+a.y+1e-4)),wy=smoothstep(.70,.90,abs(N.y));vec3 g=vec3(0.);vec2 L=vec2(0.);vec4 C=vec4(0.);
 vec2 qx=vec2(p.z,y),qz=vec2(p.x,y)+vec2(5.3,0.),qy=p.xz*.8;vec2 xx=dFdx(qx),xy=dFdy(qx),zx=dFdx(qz),zy=dFdy(qz),yx=dFdx(qy),yy=dFdy(qy);
 if(wx*(1.-wy)>.01){float w=wx*(1.-wy);if(kl>.01)cragLay(qx,xx,xy,uMs[mi],r1,r2,w*kl,vec3(0.,0.,1.),vec3(Md.w,1.,Ml.w),g,L,C);if(kl<.99)cragLay(qx,xx,xy,uMs[mi],vec2(0.),vec2(0.),w*(1.-kl),vec3(0.,0.,1.),vec3(Md.w,1.,Ml.w),g,L,C);}if((1.-wx)*(1.-wy)>.01){float w=(1.-wx)*(1.-wy);if(kl>.01)cragLay(qz,zx,zy,uMs[mi],r1,r2,w*kl,vec3(1.,0.,0.),vec3(Md.w,1.,Ml.w),g,L,C);if(kl<.99)cragLay(qz,zx,zy,uMs[mi],vec2(0.),vec2(0.),w*(1.-kl),vec3(1.,0.,0.),vec3(Md.w,1.,Ml.w),g,L,C);}if(wy>.01)cragLay(qy,yx,yy,uMs[mi],uRot[mi],uRo2[mi],wy,vec3(.8,0.,0.),vec3(0.,0.,.8),g,L,C);
 L=mix(L,vec2(.80,.72),uCav);g*=Mg.w*(1.-uPln.x*smoothstep(.36,.60,fbm3(p*vec3(.10,.16,.10)+31.,3)));vec3 n=normalize(N-.62*(g-N*dot(N,g)));float ao=mAO*L.x,up=mAO*L.y;
 float f=fbm3(p*.13+2.,3),fd=n3(p*1.7);vec3 c=mix(Md.rgb,Ml.rgb,smoothstep(.22,.80,C.x+.34*(C.y-.5)+.7*(f-.45)));c*=.45+.95*C.z;
 float ms=smoothstep(.50,.66,fbm3(p*vec3(.07,.15,.07)+20.,4)+.14*(C.z-.4))*Mg.y*smoothstep(4.,10.,p.y);for(int i=0;i<3;i++)if(uMoP[i].z>0.){vec2 q=(p.zy-uMoP[i].xy)/uMoP[i].zw;ms=max(ms,.85*smoothstep(1.05,.15,length(q)+(uMoN.w>0.?uMoN.w*(fbm3(p*uMoN.xyz+3.,4)-.47):2.6*(fbm3(p*vec3(.30,1.1,.22)+3.,3)-.47))+1.1*(C.z-.4)));}c=mix(c,uMoss*(.5+.8*C.z),ms*.75);
 // grass holds on to the ledges
 float gt=n.y*.55+N.y*.60+(f-.45)*.7+(fd-.5)*.22,gm=min(1.,smoothstep(.42,.66,gt)*grass*Mg.x*smoothstep(2.4,6.,p.y));gm=max(gm,smoothstep(1.1,2.2,grass)*smoothstep(.06,.34,gt+.25*C.z));vec3 gc=mix(uGrA,uGrB,clamp(fbm3(p*vec3(.9,1.6,.9),3)*1.7-.35,0.,1.));c=mix(c,gc,gm);n=normalize(mix(n,normalize(N+vec3(0.,.4,0.)),gm*.6));
 // sea-worn foot: algae, then black and wet
 float wl=p.y+(f-.5)*2.4+(C.z-.4)*.9,td=smoothstep(Mg.z,Mg.z*.45,wl)*step(.01,Mg.z);c=mix(c,uFoot*(.35+1.1*C.z),td*.85);float wet=smoothstep(1.25,.25,p.y+(C.z-.4)*.5);c*=mix(1.,.30,wet);
 float nl=max(0.,dot(n,uSun))*smoothstep(.22-uUpO,.70-uUpO,up)*lit;vec3 e=uSunC*nl*(1.+1.6*gm)+uSkyC*(.42+.58*n.y)*mix(ao,up,.6)+uHorC*(1.-abs(n.y))*ao*(.30+1.5*pow(.5+.5*dot(n,uHorD),2.))+uSeaC*(.5-.5*n.y)*ao;
 return c*e+uHorC*.05*max(wet,.5*td)*ao;}`;
const VS_CRAG=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;uniform mat4 uVP;uniform vec3 uOff;uniform vec2 uScl;out vec3 vP,vN;out vec3 vA;flat out int vM;void main(){vP=aP;vN=aN;vA=aA.yzw;vM=int(aA.x+.5);gl_Position=uVP*vec4(aP*(uScl.x>0.?uScl.x:1.)+uOff,1.);}`;
const FS_CRAG=G_NOISE+G_D+G_CAM+G_CRAG+`in vec3 vP,vN;in vec3 vA;flat in int vM;uniform vec3 uFogC,uOff,uOffV;uniform float uFogD,uCut,uVq,uFar;uniform vec3 uDark,uGrC,uRec,uSpC;uniform vec4 uSpot;uniform float uGuY;uniform vec4 uGul;uniform vec2 uScl;uniform vec4 uFld,uPatch,uMist,uMistC,uGlr,uHol;uniform vec3 uGlrD;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){if(vP.y<uCut)discard;vec3 w=vP*(uScl.x>0.?uScl.x:1.)+uOff;float ds=length(w-uEye);float gr=vA.y;
 // a grassy strip above the wall (centre z, height, half length), dark turf on the slope over it
 float yy=0.,pk=0.;if(uPatch.w>0.){yy=vP.y-uPatch.y-.34*(vP.z-uPatch.x)+4.5*(fbm3(vP*.16,3)-.47);pk=uPatch.w*smoothstep(uPatch.z*1.6,uPatch.z*.6,abs(vP.z-uPatch.x)+7.*(fbm3(vP*.2+9.,2)-.5));gr=max(gr,2.*uPatch.w*smoothstep(1.,6.,yy)*smoothstep(-112.,-130.,vP.z));}
 vec3 c=crag(vP,normalize(vN),vA.x,vM,gr,vA.z,ds);if(uPatch.w>0.){float v=fbm3(vP*vec3(.55,1.2,.55),3);c=mix(c*mix(1.,.26,uPatch.w*smoothstep(2.5,6.,yy)*smoothstep(-112.,-130.,vP.z)),uGrC*mix(.30,1.45,smoothstep(.28,.66,v)),pk*smoothstep(-4.4,-2.6,yy)*smoothstep(5.6,2.,yy));}
 if(uFin.x>0.){vec2 q=vec2(vP.z,vP.y);q+=.8*(n3(vP*.23)-.5);float s=sin(uFin.w),k=cos(uFin.w);q=vec2(k*q.x+s*q.y,k*q.y-s*q.x);vec4 a=texture(uSt,q/uFin.y);c*=clamp(1.+uFin.x*((a.y-.5)*4.+(a.x-.5)*2.5),.35,2.2)*mix(1.,.25+a.z,uFin.z);}
 // broad folds that run down the wall, a deep cave, less haze on the far headland
 if(uFld.x>0.){vec2 q=vP.zy;float k=fbm2(vec2(uFld.y*q.x+uFld.z*q.y,uFld.y*q.y-uFld.z*q.x)*vec2(.17,.030)+7.,3);c*=exp2((k-.47)*uFld.x);}if(uGul.w>0.){float g=(vP.z-uGul.x-uGul.y*vP.y+4.*(fbm3(vP*.12+4.,3)-.5))/uGul.z;g*=g>0.?1.35:.75;float gw=uGul.w*mix(1.,smoothstep(7.,12.,vP.y),uGuY);c*=(1.-gw*exp(-g*g))*(1.+.45*gw*exp(-(g+1.9)*(g+1.9)*.8));}if(uRec.z>0.){float g=(vP.y-uRec.x-2.2*(fbm3(vP*vec3(.10,.0,.05)+2.,3)-.47))/uRec.y;c*=1.-uRec.z*exp(-g*g)+.5*uRec.z*exp(-(g+2.)*(g+2.)*1.6);}if(uDark.z>0.)c*=1.-uDark.z*smoothstep(uDark.x,uDark.y,vP.z+4.*(fbm3(vP*.1,2)-.5)+.25*vP.y);
 // a hollow under a rib that comes down along the wall: centre z, height of the rib there, its slope, strength
 if(uHol.w>0.){float n=fbm3(vP*vec3(.2,.5,.2),3)-.47,h=uHol.y+uHol.z*(vP.z-uHol.x)+2.2*n-vP.y;c*=1.-uHol.w*smoothstep(-.2,1.3,h)*smoothstep(uHol.x-6.,uHol.x+1.,vP.z+3.*n)*(1.-.45*smoothstep(5.2,4.2,vP.y+3.*n)*smoothstep(1.2,2.6,vP.y));}
 // one bright cushion of grass: centre z, height, half length, half height
 if(uSpot.z>0.){vec2 q=vec2(vP.z-uSpot.x,vP.y-uSpot.y);q.y-=.4*q.x;float n=fbm3(vP*1.6,3);c=mix(c,uSpC*(.25+1.4*n),smoothstep(1.,.45,length(q/uSpot.zw)+2.2*(n-.47)));}
 c=mix(c,uFogC,1.-exp(-ds*uFogD*(uFar>0.&&vP.z<-400.?uFar:1.)));c=mix(c,uMistC.rgb,uMist.w*exp(-max(w.y,0.)/max(uMist.x,.01))*smoothstep(uMist.y,uMist.z,ds)*(uMistC.w>2.?smoothstep(uMistC.w*1.4,uMistC.w,ds):1.)*(.55+.9*n3(w*vec3(.09,.22,.09))));if(uGlr.w>0.)c+=uGlr.rgb*pow(max(dot(normalize(w-uEye),uGlrD),0.),uGlr.w)*smoothstep(10.,60.,ds);oC=vec4(c,1.);oV=vec4(velOf(w,uOffV+vP*uScl.y)*(1.-uVq),ds,1.);}`;
// list of {f,lo,hi,res, m: material, grass, lit, ao: distance of the ambient shade, sun: direction for cast shadows}
const cragSun=(f,s)=>p=>{let m=1;for(const t of[.9,1.8,3.2,5.4,8.6,13,19]){const d=f([p[0]+s[0]*t,p[1]+s[1]*t,p[2]+s[2]*t]);m=min(m,.75+d/(t*.20));if(m<=0)return[0,0,0];}return[0,m,0];};
function cragMesh(list){for(const r of list)if(r.sun)r.w=cragSun(r.f.c||r.f,r.sun);const B=new Builder();for(const r of list){const s=B.v.length/12;B.nets(r.m||0,r.f,r.lo,r.hi,r.res,typeof r.w==='function'?r.w:()=>[r.grass||0,r.lit==null?1:r.lit,0]);B.bakeAO(r.f,r.ao||6,s);}cragMesh.n=B.v.length/12;return B.mesh();}
