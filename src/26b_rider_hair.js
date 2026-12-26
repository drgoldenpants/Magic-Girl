// ---------- hair: sculpted, pointed locks (closed tapered bodies) with fine strands on top; the simulation moves their middle lines ----------
const G_LOCK=`uniform sampler2D uGd,uGl,uLk;uniform mat4 uHd;uniform float uHT;
// uGd: middle lines now (rider space), 15 points x locks. uLk, three rows per lock at rest (head space): direction + random, half width + crease, half thickness + kind
void bw(float s,out int i,out vec4 b,out vec4 d){float x=clamp(s,0.,.9999)*14.;i=int(x);float f=x-float(i),g=1.-f;b=vec4(g*g*g,3.*f*f*f-6.*f*f+4.,-3.*f*f*f+3.*f*f+3.*f+1.,f*f*f)/6.;d=vec4(-g*g,3.*f*f-4.*f,-3.*f*f+2.*f+1.,f*f)*.5;}
void row(sampler2D t,int y,int i,vec4 b,vec4 d,out vec3 p,out vec3 e){vec3 A=texelFetch(t,ivec2(max(i-1,0),y),0).xyz,B=texelFetch(t,ivec2(i,y),0).xyz,C=texelFetch(t,ivec2(i+1,y),0).xyz,D=texelFetch(t,ivec2(min(i+2,14),y),0).xyz;if(i==0)A=2.*B-C;if(i==13)D=2.*C-B;p=b.x*A+b.y*B+b.z*C+b.w*D;e=d.x*A+d.y*B+d.z*C+d.w*D;}
vec3 turn(vec3 v,vec3 a,vec3 b){vec3 w=cross(a,b);return v+cross(w,v)+cross(w,cross(w,v))/(1.+max(dot(a,b),-.6));}
// cross-section: full outside with one or two soft creases, flatter inside, thin at the edges
vec2 sect(float a,vec3 k){float c=cos(a),s=sin(a),y=s>0.?pow(s,1.12):-.55*pow(-s,.85),e=c-k.x,g=c-k.y;return vec2(c,y*(1.-step(0.,s)*k.z*(.34*exp(-e*e/.022)+.22*exp(-g*g/.012))));}
void lockP(int g,float s,float a,float rho,out vec3 P,out vec3 T,out vec3 N,out vec3 Wd,out vec4 id){int i;vec4 b,d;s=min(s,.996);bw(s,i,b,d);vec3 q,e,t0,x0,w,dw,h,dh;row(uGd,g,i,b,d,q,e);row(uLk,3*g,i,b,d,t0,x0);row(uLk,3*g+1,i,b,d,w,dw);row(uLk,3*g+2,i,b,d,h,dh);
 id=vec4(texelFetch(uLk,ivec2(0,3*g),0).w,texelFetch(uLk,ivec2(0,3*g+1),0).w,texelFetch(uLk,ivec2(0,3*g+2),0).w,length(texelFetch(uLk,ivec2(7,3*g+1),0).xyz));
 mat3 H=mat3(uHd);vec3 ta=normalize(H*t0),tb=normalize(e);w=turn(H*w,ta,tb);h=turn(H*h,ta,tb);dw=turn(H*dw,ta,tb);dh=turn(H*dh,ta,tb);
 vec3 k=vec3(-.55+.75*fract(id.x*7.13),.30+.45*fract(id.x*3.77),id.y*smoothstep(.10,.45,s));vec2 c=sect(a,k),c1=sect(a+.07,k),c0=sect(a-.07,k);
 q+=(sin(vec3(id.x*40.+s*5.+uHT*21.,id.x*77.+s*4.+uHT*17.,id.x*13.+uHT*19.)))*.0010*s*s;
 P=q+(w*c.x+h*c.y)*rho;vec3 da=w*(c1.x-c0.x)+h*(c1.y-c0.y),ds=e+dw*c.x+dh*c.y,o=w*c.x/max(dot(w,w),1e-9)+h*c.y/max(dot(h,h),1e-9);N=normalize(cross(da,ds));if(dot(N,o)<0.)N=-N;N=normalize(N+normalize(P-(uHd*vec4(0.,.757,-.035,1.)).xyz)*(id.w>0.?2.2*(1.-smoothstep(.35,.75,s)):0.));T=normalize(ds);Wd=normalize(w+1e-7);}
`;
const G_LOCKV=`uniform mat4 uM,uPM,uVPo,uPVPo,uHdP,uSM;uniform sampler2DShadow uShadow;uniform float uShOn;uniform vec3 uSunR;
float sv(vec3 p){vec4 q=uSM*vec4((uM*vec4(p,1.)).xyz,1.);vec3 s=q.xyz*.5+.5;return texture(uShadow,vec3(s.xy,s.z-.0008));}
float sunAt(vec3 p){return uShOn>.5?.45*sv(p+uSunR*.006)+.30*sv(p+uSunR*.018)+.25*sv(p+uSunR*.042):1.;}
vec4 lightAt(int g,float s){float x=clamp(s,0.,.9999)*14.;int i=int(x);return mix(texelFetch(uGl,ivec2(i,g),0),texelFetch(uGl,ivec2(i+1,g),0),x-float(i));}
`;
const VS_HEAD3=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
`;
const VS_RLOCK=VS_HEAD3+`layout(location=0)in vec2 aV;`+G_LOCK+G_LOCKV+`out vec3 vP,vT,vN,vW,vR;out vec4 vL,vS,vV,vQ,vU;
void main(){vec3 p,t,n,w;vec4 id;int g=gl_InstanceID;float fr=step(texelFetch(uLk,ivec2(0,3*g+2),0).w,1.5);lockP(g,aV.x,aV.y,1.-mix(.30,.52,fr)*smoothstep(mix(.45,.38,fr),1.,aV.x),p,t,n,w,id);mat3 m=mat3(uM);vec4 W=uM*vec4(p,1.);vP=W.xyz;vT=m*t;vN=m*n;vW=m*w;vR=m*(p-(uHd*vec4(0.,.757,-.035,1.)).xyz);vL=lightAt(g,aV.x);
 vQ=vec4(aV.x,sunAt(p+n*.002),id.x,cos(aV.y));vU=vec4(cos(aV.y)*id.w,aV.x,id.z,sin(aV.y));vS=uVPo*W;vV=uPVPo*(uPM*vec4((uHdP*vec4(p,1.)).xyz,1.));gl_Position=vS;}`;
const G_HAIRL=`uniform vec2 uJx;uniform vec3 uEyeO,uHairA,uHairB,uHairC;uniform float uVelK,uMaxC,uHairS;uniform vec4 uPt[3];uniform vec3 uPtC[3];in vec3 vP,vT,vN,vR;in vec4 vL,vS,vV,vQ;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float g1(float x,float w){return exp(-x*x/(2.*w*w));}
// light scattered by a bundle of hair: direct shine, coloured second shine, light coming through; rn random number of the strand, rl of the lock, gap = how open the place is, th = how thin the lock is here
vec3 hairLit(vec3 N,vec3 T,vec3 V,vec3 alb,float s,float rn,float rl,float gap,float th,float sun){vec3 am=ambient(N);float ar=clamp(dot(am,vec3(1.))/max(dot(ambient(vec3(0.,.25,0.)),vec3(1.)),1e-4),.35,1.8);vec3 c=alb*vL.rgb*gap*mix(1.,ar,.60);float tv=dot(T,V),to=asin(clamp(tv,-1.,1.)),nv=sat(dot(N,V));c+=ambient(normalize(reflect(-V,N)))*vL.w*gap*vec3(1.,.80,.78)*(.010+.034*pow(1.-nv,3.))*(.3+1.4*rn*rn);
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*sun,uL2C*vL.w,uL3C*vL.w);for(int i=0;i<3;i++){float sl=dot(T,Ls[i]),ti=asin(clamp(sl,-1.,1.)),h=(ti+to)*.5,cl=cos(ti);vec3 pl=normalize(Ls[i]-T*sl+1e-4),pv=normalize(V-T*tv+1e-4);float cp=dot(pl,pv),sh=(rn-.5)*.08+(rl-.5)*.10,nl=dot(N,Ls[i]),df=sat(nl*.72+.28);
  if(i==0)c+=Lc[0]*gap*uHairC*uHairS*smoothstep(.30,.82,mix(nl,dot(normalize(vR),Ls[0]),.65))*(.45+.55*cl)*(.45+1.1*rn);float R=g1(h+.06+sh,.11)*(.25+.75*sqrt(max(0.,.5+.5*cp))),TR=g1(h-.09+sh,.20)*(.35+.65*max(0.,cp)),TT=g1(h-.02+sh,.17)*pow(max(0.,.5-.5*cp),5.)*th;
  c+=Lc[i]*cl*gap*(vec3(.040,.034,.034)*R*df+pow(alb,vec3(.62))*.11*TR*df+pow(alb,vec3(.50))*.40*TT+alb*.36*df);
  if(uJx.x>0.)c+=Lc[i]*gap*(pow(alb,vec3(.55))*.34*pow(sat(.15-dot(V,Ls[i])),2.)*pow(1.-nv,2.)*(.4+1.2*rn)+pow(alb,vec3(.62))*.05*TR*df);}   // journey: strands at the outline lit from behind
 // journey: the sky lies on the crown as a soft ring that runs across the strands; every lock carries its piece of it a little higher or lower, single hairs glint, deep between the locks it is dark
 if(uJx.x>0.){vec3 up=normalize(vec3(0.,1.,0.)+V*.35);float sl=dot(T,up),h=(asin(clamp(sl,-1.,1.))+to)*.5+(rl-.5)*.30+(rn-.5)*.16,w=smoothstep(-.10,.55,dot(N,up))*vL.w*gap;vec3 sk=ambient(up);
  c+=sk*w*(vec3(.105,.092,.092)*g1(h+.05,.075)*(.20+1.7*rn*rn)+pow(alb,vec3(.60))*.34*g1(h-.12,.15)*(.5+.9*rn));c*=1.-.24*(1.-w)*(1.-rn);}
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float q=dot(d,d);c+=uPtC[i]/(q+uPt[i].w)*alb*.16*sat(.4+.6*dot(N,d)/sqrt(q));}return c;}
void outH(vec3 c,float a){vec2 v=(vS.xy/vS.w-vV.xy/vV.w)*.5*uVelK;oC=vec4(clamp(c,0.,uMaxC),1.);oV=vec4(v,length(uEyeO-vP),a);}
`;
const FS_RLOCK=G_NOISE+G_PANO+G_LIGHT+G_HAIRL+`in vec3 vW;in vec4 vU;
void main(){vec3 V=normalize(uEyeO-vP),T=normalize(vT),N=normalize(vN),W=normalize(vW);if(dot(N,V)<0.)N=normalize(N-1.05*V*dot(N,V));float s=vU.y,r=vQ.z,x=vU.x,fw=fwidth(x)+1e-6,k1=1.-smoothstep(.22,.75,fw*1500.),k2=1.-smoothstep(.22,.75,fw*560.),k3=1.-smoothstep(.22,.75,fw*200.);
 {float px=.5/max(fw,1e-6),fq=min(1400.,px),cu=n2(vec2(x*fq+r*91.,r*17.+s*1.5))*.65+n2(vec2(x*fq*.37+r*31.,r*7.+s))*.35;float fr=step(vU.z,1.5);if(cu<smoothstep(mix(.46,.34,fr),mix(1.06,.99,fr),s)*.92)discard;}
 vec2 q1=vec2(x*1500.+r*211.,s*5.+r*13.),q2=vec2(x*560.+r*97.,s*4.+r*7.),q3=vec2(x*200.+r*37.,s*3.+r*3.);float a=n2(q1),b=n2(q2),c_=n2(q3),st=clamp(.5+(a-.5)*.55*k1+(b-.5)*.60*k2+(c_-.5)*.55*k3,0.,1.),sl=(n2(q1+vec2(.35,0.))-n2(q1-vec2(.35,0.)))*.28*k1+(n2(q2+vec2(.35,0.))-n2(q2-vec2(.35,0.)))*.34*k2+(n2(q3+vec2(.35,0.))-n2(q3-vec2(.35,0.)))*.40*k3;N=normalize(N-W*sl);
 float e=abs(vQ.w),in_=smoothstep(.15,-.45,vU.w),gap=(1.-.30*smoothstep(.60,1.,e)*smoothstep(.25,.70,s))*(1.-.60*in_)*mix(.55,1.,smoothstep(.0,.10,s));if(vU.z>2.5&&vU.z<3.5)gap*=.74;
 vec3 alb=mix(uHairA,uHairB,smoothstep(.05,1.,s)*.80+.12)*(.72+.56*st)*(.88+.24*r);outH(hairLit(N,T,V,alb,s,st,r,gap,mix(.20,1.,smoothstep(.55,1.,max(e,s))),vQ.y),.12*smoothstep(.75,1.,s));}`;
// fine strands lying on the locks, a few loose ones
const VS_RSTR=VS_HEAD3+`layout(location=0)in vec4 aI;layout(location=1)in vec4 aJ;uniform float uSeg,uHw,uMinW;`+G_STRAND+G_LOCK+G_LOCKV+`out vec3 vP,vT,vN,vR;out vec4 vL,vS,vV,vQ,vU;
void main(){float k=float(gl_VertexID>>1)/uSeg,sd=float(gl_VertexID&1)*2.-1.,s=mix(aI.w,aJ.x,k);vec3 p,t,n,w;vec4 id;int g=int(aI.x+.5);lockP(g,s,aI.y,aI.z,p,t,n,w,id);float ly=step(.925,fract(aJ.y*7.31+aJ.z))*(id.z<.5?.7:1.);vec3 r=aJ.yzw-.5;float s2=s*s;p+=r*(.0030+.020*ly)*s2+(aJ.zwy-.5)*(.0022+.022*ly)*s2*s2+sin(vec3(aJ.y*60.+s*7.,aJ.z*50.+s*6.,aJ.w*70.+s*8.))*(.0009+.0028*ly)*s;
 float d=length(uEyeR-p),wd=max(uHw*(1.-.6*k*k)*(1.-.85*smoothstep(.75,1.,k)),uMinW*d*uPxS)*.5;vec3 q=p+side(p,t)*wd*sd;vec4 W=uM*vec4(q,1.);mat3 m=mat3(uM);vP=W.xyz;vT=m*t;vN=m*n;vR=m*(p-(uHd*vec4(0.,.757,-.035,1.)).xyz);vL=lightAt(g,s);vQ=vec4(s,sunAt(p+n*.002),aJ.w,cos(aI.y));vU=vec4(id.x,ly,id.z,sin(aI.y));vS=uVPo*W;vV=uPVPo*(uPM*vec4((uHdP*vec4(q,1.)).xyz,1.));gl_Position=vS;}`;
const FS_RSTR=G_NOISE+G_PANO+G_LIGHT+G_HAIRL+`in vec4 vU;
void main(){vec3 V=normalize(uEyeO-vP),T=normalize(vT),N=normalize(vN);if(dot(N,V)<0.)N=normalize(N-1.1*V*dot(N,V));float s=vQ.x,rn=vQ.z,e=abs(vQ.w),gap=(1.-.26*smoothstep(.60,1.,e)*smoothstep(.25,.70,s))*(1.-.45*smoothstep(.15,-.45,vU.w))*mix(.6,1.,smoothstep(.0,.10,s));if(vU.z>2.5&&vU.z<3.5)gap*=.74;
 vec3 alb=mix(uHairA,uHairB,smoothstep(.05,1.,s)*.85+.12)*(.62+.62*rn+1.25*step(.90,fract(rn*17.3)))*(.88+.24*vU.x);outH(hairLit(N,T,V,alb,s,rn,vU.x,gap,1.,vQ.y),.18*smoothstep(.7,1.,s));}`;
const VS_RLOCKD=VS_HEAD3+`layout(location=0)in vec2 aV;`+G_LOCK+`uniform mat4 uMVP;void main(){vec3 p,t,n,w;vec4 id;lockP(gl_InstanceID,aV.x,aV.y,1.,p,t,n,w,id);gl_Position=uMVP*vec4(p,1.);}`;
// grid of one lock: nr rings, no points outside, ni inside
function lockGrid(nr,no,ni){const v=[],ix=[],n=no+ni;for(let r=0;r<=nr;r++)for(let k=0;k<n;k++)v.push(r/nr,k<=no?PI*k/no:PI+PI*(k-no)/ni);for(let r=0;r<nr;r++)for(let k=0;k<n;k++){const a=r*n+k,b=r*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}const ib=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{v:vao([[vbuf(new Float32Array(v)),2,[[0,2,0]]]],ib),n:ix.length};}
function hairInit(R,sim){const H=HAIRDATA,n=R.ng=H.n,raw=Uint8Array.from(atob(H.d),c=>c.charCodeAt(0)),u=new Uint16Array(raw.buffer),at=(l,i,k)=>u[(l*15+i)*9+k]*H.sc[k]+H.lo[k],D=x=>new Prog(...x),rest=R.hRest=new Float32Array(45*n),tx=new Float32Array(180*n);
 for(let l=0;l<n;l++)for(let i=0;i<15;i++)for(let k=0;k<3;k++){rest[(l*15+i)*3+k]=at(l,i,k);const a=max(i-1,0),b=min(i+1,14);tx[((3*l)*15+i)*4+k]=at(l,b,k)-at(l,a,k);tx[((3*l+1)*15+i)*4+k]=at(l,i,3+k);tx[((3*l+2)*15+i)*4+k]=at(l,i,6+k);}
 for(let l=0;l<n;l++)for(let i=0;i<15;i++){const o=(3*l*15+i)*4,q=1/(Math.hypot(tx[o],tx[o+1],tx[o+2])+1e-9);for(let k=0;k<3;k++)tx[o+k]*=q;tx[o+3]=H.rnd[l];tx[((3*l+1)*15+i)*4+3]=H.crease[l];tx[((3*l+2)*15+i)*4+3]=H.kind[l];}
 R.lkt=tex2D(15,3*n,gl.RGBA32F,{nearest:true});gl.bindTexture(gl.TEXTURE_2D,R.lkt);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,15,3*n,gl.RGBA,gl.FLOAT,tx);
 R.gk=Float32Array.from({length:15*n},(_,q)=>{const s=q%15/14;return 1;});R.gT=new Float32Array(45*n);R.gd=new Float32Array(60*n);R.gtx=tex2D(15,n,gl.RGBA32F,{nearest:true});R.glt=new RT(15,n,1,{nearest:true});R.hSim=sim.s.guides.n===15*n;if(!R.hSim)console.log('hair: the simulation belongs to another cut, showing the hair at rest');
 R.lockHi=lockGrid(30,16,6);R.lockLo=lockGrid(9,6,3);const q=rng(41),L=[];for(let l=0;l<n;l++){const w=Math.hypot(at(l,7,3),at(l,7,4),at(l,7,5)),in_=H.kind[l]===3,m=Math.round(w*H.len[l]*(in_?52000:H.kind[l]<2?205000:165000));for(let i=0;i<m;i++){const c=(q()*2-1)*.985,o=q()<.10&&Math.abs(c)>.5;L.push([l,o?TAU-Math.acos(c):Math.acos(c),1.01+.07*q()*q(),.01+.05*q(),(H.kind[l]<2?.54:.62)+(H.kind[l]<2?.459:.379)*Math.pow(q(),.6),q(),q(),q()]);}}
 for(let i=L.length-1;i>0;i--){const j=Math.floor(q()*(i+1));[L[i],L[j]]=[L[j],L[i]];}R.nh=L.length;R.hair=vao([[vbuf(new Float32Array(L.flat())),8,[[0,4,0],[1,4,4]],1]]);
 Object.assign(R.p,{lock:D(['rlock',FS_RLOCK,VS_RLOCK]),hair:D(['rstr',FS_RSTR,VS_RSTR]),hairD:D(['rlockd',FS_RDEP,VS_RLOCKD])});}
// middle lines of film frame f (head space) -> rider space
function hairPose(R,it,H){if(R.hSim&&!(it.look&&it.look.comb)){R.hs.eval('guides',it.f,R.gT);if(SIMX){const o=R.gX||=new Float32Array(R.gT.length);R.hs.eval('guides',SIMX.b,o);for(let i=0;i<o.length;i++)R.gT[i]+=(o[i]-R.gT[i])*SIMX.t;}}else R.gT.set(R.hRest);if(CLOTHX)CLOTHX.hair(R.gT,R.hRest);const G=R.gT,d=R.gd;for(let i=0,j=0;i<G.length;i+=3,j+=4){const k=R.gk[j>>2],x=G[i]*k,y=.757+(G[i+1]-.757)*k,z=-.035+(G[i+2]+.035)*k;d[j]=H[0]*x+H[4]*y+H[8]*z+H[12];d[j+1]=H[1]*x+H[5]*y+H[9]*z+H[13];d[j+2]=H[2]*x+H[6]*y+H[10]*z+H[14];}gl.bindTexture(gl.TEXTURE_2D,R.gtx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,15,R.ng,gl.RGBA,gl.FLOAT,d);}
function hairDepth(R,it,mvp,tiles){const m=tiles?R.lockLo:R.lockHi,h=R.p.hairD.use({uGd:R.gtx,uGl:R.gtx,uLk:R.lkt,uHd:R.hd,uHT:it.t||0}),s=RAMB.s,go=()=>gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,R.ng);gl.bindVertexArray(m.v);if(!tiles){h.set('uMVP',mvp);go();return;}for(let i=0;i<32;i++){gl.viewport((i&7)*s,(i>>3)*s,s,s);h.set('uMVP',tiles[i]);go();}}
function drawHair(R,U,C,k,hd,tint){if(k.bald)return;const u={...U,uGd:R.gtx,uGl:R.glt.tex[0],uLk:R.lkt,uHd:R.hd,uHdP:R.hdq,uHairA:tint(C.hairA,k.hair),uHairB:tint(C.hairB,k.hair),uHairC:C.hairC,uHairS:k.hairSun??.25};R.p.lock.use(u);gl.bindVertexArray(R.lockHi.v);gl.drawElementsInstanced(gl.TRIANGLES,R.lockHi.n,gl.UNSIGNED_SHORT,0,R.ng);
 if(k.solid)return;const nh=Math.round(R.nh*clamp(.0011/hd,.22,1)),sg=hd>.0016?10:18;R.p.hair.use({...u,uSeg:sg,uHw:.00070*sqrt(R.nh/nh),uMinW:1.05});gl.bindVertexArray(R.hair);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,2*sg+2,nh);}
