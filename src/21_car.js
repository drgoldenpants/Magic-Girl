// ---------- Single-seater race car: baked mesh (tools/bake_car.py, bake_carlight.py) and its surface shader ----------
// metres, origin = rear axle on the ground, +z = backwards, +y up. Shape and pose come from a bundle adjustment over the clip; all lettering and badges are made up.
const CARD={R:.36,xr:.854,wr:.437,xf:.90,wf:.386,WB:4.2,lamp:[0,.470,.863],strip:[.4785,.859,.9195],exh:[0,.588,.312]};
// decoder for tools/hsmesh.py: byte planes with deltas -> {n,pos,nrm,att:[Uint8Array],idx,head}
function hsMesh(name){const buf=ASSET[name];if(!buf)throw new Error('missing asset '+name);const dv=new DataView(buf),hl=dv.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl))),n=h.n,b=new Uint8Array(buf,8+hl);let o=0;const pl=c=>{const a=b.subarray(o,o+c);o+=c;return a;};
 const pos=new Float32Array(n*3),nrm=new Float32Array(n*3),att=[];for(let k=0;k<3;k++){const a=pl(n),c=pl(n);let q=0;for(let i=0;i<n;i++){const z=a[i]|c[i]<<8;q+=(z>>1)^-(z&1);pos[i*3+k]=h.lo[k]+q*h.sc;}}
 {const a=pl(n),c=pl(n);let u=0,v=0;for(let i=0;i<n;i++){u=(u+a[i])<<24>>24;v=(v+c[i])<<24>>24;let x=u/127,y=v/127,z=1-abs(x)-abs(y);if(z<0){const t=x;x=(1-abs(y))*(x>=0?1:-1);y=(1-abs(t))*(y>=0?1:-1);}const l=Math.hypot(x,y,z)||1;nrm[i*3]=x/l;nrm[i*3+1]=y/l;nrm[i*3+2]=z/l;}}
 for(let k=0;k<h.k;k++){const a=pl(n),c=new Uint8Array(n);let q=0;for(let i=0;i<n;i++)c[i]=q=(q+a[i])&255;att.push(c);}
 const lo=pl(h.m),hi=pl(h.m),ex=n>65535?pl(h.m):null,idx=new Uint32Array(h.m);let w=0;for(let i=0;i<h.m;i++){const e=lo[i]|hi[i]<<8|(ex?ex[i]<<16:0);idx[i]=w-e;if(!e)w++;}return{n,pos,nrm,att,idx,head:h};}
const CARM='PAINT PAINTD PAINTE PAINTW PAINTL WINGR CARBON CARBONG GLOSSB BLACK DARK SUIT RUBBER RING METAL METALW DMETAL STEELB EXHIN RIM GLASS LAMP STRIP HELMET WHITE LINE SEAM'.split(' ');
// albedo as displayed under full light, roughness, reflectance, clear coat
const CARMT={PAINT:[D(198,62,29),.46,.27,.02],PAINTD:[D(150,38,20),.46,.08,.03],PAINTE:[D(184,66,30),.50,.05,.02],PAINTW:[D(202,74,40),.40,.12,.12],PAINTL:[D(120,28,20),.45,.05,0],WINGR:[D(66,18,8),.82,.002,0],CARBON:[D(8,9,13),.50,.022,.04],CARBONG:[D(9,10,14),.34,.035,.20],GLOSSB:[D(12,13,17),.26,.045,.35],BLACK:[D(7,8,12),.55,.03,0],DARK:[D(4,4,6),.8,.008,0],SUIT:[D(40,14,16),.8,.02,0],
 RUBBER:[D(11,16,28),.50,.021,0],RING:[D(206,30,34),.6,.03,0],METAL:[D(84,84,90),.36,.28,0],METALW:[D(204,206,210),.38,.35,0],DMETAL:[D(52,54,60),.38,.22,0],STEELB:[D(150,152,160),.30,.4,0],EXHIN:[D(26,24,26),.45,.1,0],RIM:[D(26,28,34),.4,.08,.1],GLASS:[D(58,26,20),.10,.12,1],LAMP:[D(60,16,10),.5,.04,0],STRIP:[D(60,16,10),.5,.04,0],HELMET:[D(176,180,190),.24,.045,.8],WHITE:[D(214,214,216),.5,.04,.1],LINE:[D(150,140,138),.35,.12,0],SEAM:[D(30,8,8),.8,.01,0]};
const VS_CAR=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=4)in vec4 aT;uniform mat4 uVPo,uM,uPM,uPVPo;uniform float uDrop,uCan;out vec3 vP,vR,vRN;flat out int vM;out vec3 vA;out vec4 vT,vC,vPC;
void main(){vR=aP;vec3 q=aP;q.y-=uDrop*step(.12,q.z)*smoothstep(.62,.80,q.y);vRN=aN;vM=int(aA.x+.5)-50;if(uCan>.5&&vM==23){q=vec3(q.x*2.15,.595+(q.y-.608)*.86,-2.62+(q.z+2.507)*3.0);vRN=normalize(aN/vec3(2.15,.86,3.0));}else if(uCan>.5&&vM==11)q.y=min(q.y,.60);vA=aA.yzw;vT=aT;vec4 w=uM*vec4(q,1.);vP=w.xyz;vC=uVPo*w;vPC=uPVPo*(uPM*vec4(q,1.));gl_Position=vC;}`;
const NLM=20;
const FS_CAR=G_NOISE+G_D+`
in vec3 vP,vR,vRN;flat in int vM;in vec3 vA;in vec4 vT,vC,vPC;uniform float uCanF;uniform vec3 uAl[27];uniform vec4 uPr[27];uniform vec4 uLm[${NLM}];uniform int uLn;uniform vec3 uEyeC,uEyeO,uEp[3],uEm[3],uLC,uLw,uZen,uHzn,uGrd,uStd,uFwd;uniform vec3 uLampP;uniform mat4 uS0,uS1;uniform sampler2DShadow uM0,uM1;uniform vec2 uKs;uniform float uLampI,uT;uniform vec4 uRow[2];uniform vec3 uTint,uDc[15];uniform vec4 uDr[5];uniform sampler2D uDec;
layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float shd(sampler2DShadow m,mat4 M,vec3 p){vec3 s=(M*vec4(p,1.)).xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),v=0.;for(int i=0;i<6;i++){float f=sqrt((float(i)+.5)/6.),b=a+float(i)*2.4;v+=texture(m,vec3(s.xy+vec2(cos(b),sin(b))*f*.0035,s.z-.0016));}return v/6.;}
// surroundings as seen by a mirror of roughness r (blurred analytic picture: road, lit horizon, stands, dark zenith)
vec3 env(vec3 d,float r){float b=.05+r*.55,y=d.y;float g=smoothstep(b,-b,y);vec3 s=mix(uHzn,uZen,smoothstep(-.05,.50+b*.5,y));s+=uStd*exp(-pow((y-.17)/(.13+b*.5),2.))*smoothstep(.25,.75,abs(d.x))*(.13/(.13+b*.5));s+=uFwd*exp(-pow(max(0.,1.+d.z)/(.02+b*.35),1.))*.05/(.05+b*.3)*exp(-abs(y)*5.);return mix(s,uGrd*mix(1.,.72,smoothstep(0.,-.8,y)),g);}
vec3 gp,gm;float vis(vec3 d){return dot(d*d,mix(gm,gp,step(0.,d)));}
float ggx(float nh,float a){float q=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*q*q+1e-6);}
// satin lobe: mostly without the long tail, so the paint stays deep between the highlights
float lobe(float nh,float a){float c=nh*nh,q=c*(a*a-1.)+1.;return (.85*exp((c-1.)/(c*a*a))/(c*c)+.15*a*a*a*a/(q*q))/(3.1416*a*a+1e-6);}
// livery: planar projectors (centre, u and v axis per metre) into the atlas
vec3 decal(vec3 p,float s,vec3 dx,vec3 dy){vec3 r=vec3(0.);for(int i=0;i<5;i++){vec3 c=p-uDc[i*3],U=uDc[i*3+1],Q=uDc[i*3+2];vec2 q=vec2(dot(c,U)*s,-dot(c,Q)),k=uDr[i].zw;if(max(abs(q.x),abs(q.y))<.5)r=max(r,textureGrad(uDec,uDr[i].xy+(q+.5)*k,vec2(dot(dx,U)*s,-dot(dx,Q))*k,vec2(dot(dy,U)*s,-dot(dy,Q))*k).rgb);}return r;}
float sgd(vec2 p,vec2 a,vec2 b){vec2 e=b-a,q=p-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
void main(){int m=vM;if(m==10&&vR.z>-.1&&vR.y<.175&&abs(vR.x)<.5)discard;vec3 n=normalize(vRN),v=normalize(uEyeC-vR);if(!gl_FrontFacing)n=-n;float nv=dot(n,v);if(nv<.03){n=normalize(n+v*(.03-nv));nv=.03;}
 vec3 al=uAl[m],em=vec3(0.);vec4 pr=uPr[m];float ro=pr.x,f0=pr.y,coat=pr.z;if(m<5&&vR.x>.40&&vR.z>.25)al*=.70;
 // baked values are read a little outside narrow triangles at their edges: keep them in their range, or single samples flash
 vec4 bT=clamp(vT,0.,1.);vec3 bA=clamp(vA,0.,1.);vec3 Tp=vec3(bT.x,bA.y,bT.z),Tm=vec3(bT.y,bA.z,bT.w);Tp*=Tp*.5;Tm*=Tm*.5;float E=(exp2(bA.x*9.3242)-1.)/16.;if(m<5)E=min(E,.45+.25*E)*(vR.x>.40&&vR.z>.25?.45:1.);
 {vec3 q=n*n,c=.75*n-.25*q*n,w=(1.+q)*.25;gp=clamp(Tp/max(w*(.5+c),.014),0.,1.);gm=clamp(Tm/max(w*(.5-c),.014),0.,1.);}
 {vec3 dx=dFdx(vR),dy=dFdy(vR);if(m==0){float s=sign(vR.x);vec3 mx=vec3(s,1.,1.),k=decal(vR*mx,s,dx*mx,dy*mx);al=mix(al,uAl[24],k.r);al=mix(al,vec3(.86,.29,.012),k.g);al=mix(al,vec3(.42,.075,.006),k.b);f0*=1.-.5*max(k.r,k.g);
  if(uCanF>.5&&m==23){al=vec3(.006,.009,.016);f0=.05;ro=.16;coat=.10;}float w=length(dx)+length(dy),l=min(sgd(vR.zy,vec2(-.62,.788),vec2(-.33,.722)),sgd(vR.zy,vec2(-.33,.722),vec2(-.02,.655)));if(abs(vR.x)<.09)al=mix(al,uAl[24]*.8,smoothstep(.0035+w*.5,.0035-w*.3,l)*.8);}}
 // the inside of the diffuser lies in the dark
 if(m!=21&&m!=22&&m!=12&&m!=13&&vR.z>.40&&vR.y<.392&&abs(vR.x)<.56){al*=.32;f0*=.20;coat=0.;}
 if(m==12){float tr=n3(vec3(vR.x*9.,atan(vR.y-.36,vR.z>-2.?vR.z:vR.z+4.2)*12.,0.));al*=.80+.5*tr;}
 float nk=min(.30,.35*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));vec3 col=al*(uEp[0]*Tp.x+uEp[1]*Tp.y+uEp[2]*Tp.z+uEm[0]*Tm.x+uEm[1]*Tm.y+uEm[2]*Tm.z);
 float s0=mix(1.,shd(uM0,uS0,vP),uKs.x),s1=mix(1.,shd(uM1,uS1,vP),uKs.y),a=sqrt(ro*ro*ro*ro+nk),ac=sqrt(.0004+nk),ad=sqrt(.001+nk);vec3 F0=f0*(m==12?vec3(.86,1.,1.25):mix(vec3(1.),uTint,step(float(m),4.5)));if(f0>.2)F0=mix(vec3(f0),al,.7);vec3 sp=vec3(0.);
 vec3 R=reflect(-v,n);
 // both lamp rows as endless lines of light: closest point to the mirror ray gives the long bands on the paint
 for(int i=0;i<2;i++){vec3 q=vec3(uRow[i].xy-vR.xy,0.);float dd=dot(q,q),k=dot(q,R),sh=i==0?s1:s0;vec3 d=q/sqrt(dd);col+=al*uLw*uRow[i].z*max(dot(n,d),0.)*vis(d)*sh;
  float tz=k>0.?clamp(dd*R.z/k,-90.,90.):sign(R.z)*90.;vec3 L=normalize(q+vec3(0.,0.,tz));float nl=dot(n,L);if(nl>0.){vec3 h=normalize(L+v);float fr=pow(max(1.-dot(v,h),0.),5.),g=.25/max(.10,mix(nv,1.,.35)*mix(nl,1.,.35));sp+=uLw*uRow[i].w*sqrt(dd/(dd+tz*tz))*vis(L)*sh*nl*g*((F0+(1.-F0)*fr*(1.-ro))*lobe(dot(n,h),a)*(a*2.5)+coat*(.04+.96*fr)*ggx(dot(n,h),ad)*min(.07*ad/.03,.4));}}
 for(int i=0;i<uLn;i++){vec3 L=uLm[i].xyz-vR;float q=dot(L,L);L/=sqrt(q);float nl=dot(n,L);if(nl<=0.)continue;float I=uLm[i].w*400./q*vis(L)*(L.x>0.?s0:s1);col+=al*uLw*I*nl;
  vec3 h=normalize(L+v);float nh=dot(n,h),fr=pow(max(1.-dot(v,h),0.),5.),g=.25/max(.10,mix(nv,1.,.35)*mix(nl,1.,.35));sp+=uLw*I*nl*g*((F0+(1.-F0)*fr*(1.-ro))*lobe(nh,a)+coat*(.04+.96*fr)*ggx(nh,ac)*.35);}
 float fr=pow(1.-nv,5.),vr=vis(R);sp+=env(R,ro)*(m<6?.45:1.)*(F0+(max(vec3(1.-ro),F0)-F0)*fr*.8)*vr+env(R,.08)*coat*(.04+.75*fr)*vr;
 col+=sp;
 // rain light and wing strips: baked, plus a glint
 col+=al*uLC*E;{vec3 L=uLampP-vR;float q=dot(L,L);L/=sqrt(q);col+=uLC*.05*(F0*4.+.02)*ggx(dot(n,normalize(L+v)),max(a,.06))*clamp(dot(n,L),0.,1.)/(q+.02)*smoothstep(.02,.25,E);}
 if(m==21){vec2 q=vec2(vR.x/.0445,(vR.y-.470)/.0655);vec2 c=abs(fract(q*vec2(1.5,2.5)+vec2(.5,.5))-.5);float e=max(abs(q.x),abs(q.y)),g=smoothstep(.40,.20,length(pow(c,vec2(2.))) *3.2)*step(e,1.);em=(vec3(1.,.16,.012)*.55+vec3(1.,.60,.12)*g*1.5)*uLampI*smoothstep(1.02,.9,e)+vec3(1.,.10,.008)*.2*uLampI;}
 if(m==22){float g=smoothstep(.055,.03,abs(vR.y-.859));em=(vec3(1.,.12,.012)*.8+vec3(.8,.40,.14)*g*.55)*uLampI;}
 col=min(col,vec3(16.));col+=em;vec2 vel=(vC.xy/vC.w-vPC.xy/vPC.w)*.5;oC=vec4(max(col,0.),1.);oV=vec4(vel,length(uEyeO-vP),0.);}`;
function buildCar(){const g=hsMesh('car.bin'),ns=g.head.sym;let nv=0;for(let i=0;i<ns;i++)nv=max(nv,g.idx[i]+1);const N=g.n+nv,st=17,d=new Float32Array(N*st),ix=new Uint32Array(g.idx.length+ns),q=g.att;
 const put=(o,i,s)=>{d[o]=g.pos[i*3]*s;d[o+1]=g.pos[i*3+1];d[o+2]=g.pos[i*3+2];d[o+3]=g.nrm[i*3]*s;d[o+4]=g.nrm[i*3+1];d[o+5]=g.nrm[i*3+2];d[o+6]=q[7][i]+50;d[o+7]=q[6][i]/254;d[o+8]=q[2][i]/252;d[o+9]=q[3][i]/252;const a=s>0?0:1;d[o+12]=q[a][i]/252;d[o+13]=q[1-a][i]/252;d[o+14]=q[4][i]/252;d[o+15]=q[5][i]/252;};
 for(let i=0;i<g.n;i++)put(i*st,i,1);for(let i=0;i<nv;i++)put((g.n+i)*st,i,-1);ix.set(g.idx);for(let i=0;i<ns;i+=3){ix[g.idx.length+i]=g.idx[i]+g.n;ix[g.idx.length+i+1]=g.idx[i+2]+g.n;ix[g.idx.length+i+2]=g.idx[i+1]+g.n;}
 const m=new Mesh(d,[3,3,4,2,4,1],ix);if(typeof RCAR!=='undefined')m.race=new Mesh(RCAR.calm(d,st),[3,3,4,2,4,1],ix);m.prog=new Prog('car',FS_CAR,VS_CAR);m.dec=assetTex('car_decal.png',{mips:true,aniso:4});{const pj=[];for(const[c,n,u,w,h]of[[[.535,.538,-.925],[.40,.89,.20],[1,0,.15],.40,.20],[[.688,.470,-1.215],[.93,.32,.17],[0,0,-1],.25,.25],[[.158,.768,-1.564],[.54,.84,.03],[1,0,.2],.185,.185],[[.026,.768,-.200],[1,.06,.02],[0,0,-1],.20,.10],[[.03,.672,-.42],[1,.12,.02],[0,.05,-1],.32,.04]]){const N=V.norm(n),U=V.norm(V.mad(u,N,-(u[0]*N[0]+u[1]*N[1]+u[2]*N[2]))),Q=V.cross(N,U);pj.push(...c,...V.mul(U,1/w),...V.mul(Q,1/h));}m.pj=pj;m.pr5=[0,0,512,256,512,0,256,256,768,0,256,256,0,256,256,128,256,256,512,64].map((v,i)=>v/(i%2?384:1024));}m.al=[];m.pr=[];for(const k of CARM){m.al.push(...CARMT[k][0]);m.pr.push(...CARMT[k].slice(1),0);}return m;}
// lights: [[x,y,z,intensity]...] in world space (nearest first), L: scene colours
function drawCar(it,cam,pcam,L,t){const C=it.mesh,inv=M.invRigid(it.m),lm=[];const n=min(NLM,L.lm.length);for(let i=0;i<n;i++)lm.push(...M.pt(inv,L.lm[i]),L.lm[i][3]);while(lm.length<NLM*4)lm.push(0,1,0,0);
 C.prog.use({uVPo:cam.vp,uPVPo:pcam.vp,uM:it.m,uPM:it.pm||it.m,uEyeO:cam.pos,uEyeC:M.pt(inv,cam.pos),uAl:C.al,uPr:C.pr,uLm:lm,uLn:n,uDec:C.dec,uDc:C.pj,uDr:C.pr5,uDrop:0,uCan:JOURNEY?1:0,uCanF:JOURNEY?1:0,uLampP:[CARD.lamp[0],CARD.lamp[1],CARD.lamp[2]+.03],uT:t,...L.u});C.draw();}
