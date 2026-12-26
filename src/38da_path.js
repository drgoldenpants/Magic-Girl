// ---------- the farm path close by (leg T and the farm by night): two ruts with real relief, crumbs, stones, cracked mud and puddles; loose stones and litter on it ----------
// The surface is worked out once - height, colour, slope, how hollow a place is and the shade the sun throws on it - and kept in two sheets: the near one for the strip that has real
// relief (PATHMAP.Z0 .. Z1 along the path), a coarse one of the same surface for the rest of the way. So it is calm and costs little.
//  PATHMAP.edge(x,z)   < 0 on bare earth, > 0 in the turf (metres; the same function in the shaders: pathE)
//  PATHMAP.y(x,z)      height of the relief over the level ground, 0 away from the path       PATHMAP.wet(x,z) depth of water there (metres, < 0 dry)
//  PATHMAP.wrap(mesh)  the ground net, with the strip added and the sheets bound to whatever program draws it
//  PATHMAP.water(f,cam,pc,U)  what the puddles mirror, laid over the finished picture (POST.env), with her (POST.fg)
// Behind the washing the path forks: the right branch goes through a gap in the fence, bends over the meadow and becomes the road she flies along (38g_crossing.js).
// FORK: where it leaves the path, its direction, its length, how steeply it swings at both ends; forkP(g): x along it, y across it (metres, + to the left), z half its width
const FORK={P:[-.92,-8.6],Q:[18.9,-31.4],m:[.35,.242]};{const d=[FORK.Q[0]-FORK.P[0],FORK.Q[1]-FORK.P[1]];FORK.L=Math.hypot(...d);FORK.u=d.map(v=>v/FORK.L);}
const forkP=(x,z)=>{const{P,L,u,m}=FORK,a=x-P[0],b=z-P[1],s=a*u[0]+b*u[1],t=clamp(s/L,0,1),h=L*((t*t*t-2*t*t+t)*m[0]+(t*t*t-t*t)*m[1]),k=(3*t*t-4*t+1)*m[0]+(3*t*t-2*t)*m[1];return[s,(a*u[1]-b*u[0]-h)/Math.hypot(1,k),mix(.70,2.15,sstep(5,27,s))];};
const G_PATHE=`vec3 forkP(vec2 g){vec2 d=g-vec2(${FORK.P.map(v=>v.toFixed(4)).join(',')});const vec2 U=vec2(${FORK.u.map(v=>v.toFixed(6)).join(',')});const float L=${FORK.L.toFixed(4)};float s=dot(d,U),t=clamp(s/L,0.,1.),h=L*((t*t*t-2.*t*t+t)*${FORK.m[0].toFixed(3)}+(t*t*t-t*t)*${FORK.m[1].toFixed(3)}),k=(3.*t*t-4.*t+1.)*${FORK.m[0].toFixed(3)}+(3.*t*t-2.*t)*${FORK.m[1].toFixed(3)};return vec3(s,(d.x*U.y-d.y*U.x-h)/sqrt(1.+k*k),mix(.70,2.15,smoothstep(5.,27.,s)));}
float forkE(vec2 g){vec3 q=forkP(g);return max(max(abs(q.y)-q.z,-q.x),q.x-${(FORK.L+1).toFixed(2)});}
float pathE(vec2 g){return min(abs(g.x-pathX(g.y))-.70,forkE(g))+.30*(n2(g*2.3)-.5)+.12*(n2(g*9.)-.5);}
`;
const PATHMAP=(()=>{let S=null;const Z0=3.2,Z1=-12.8,ZF=-28.8,WD=2.6,WL=-.037;
 const px=z=>.25*Math.sin(z*.19)+2.6*Math.sin(z*.047+1)-2.19+.0008*z*z*(z<0?1:0);
 // the same noise as n2() of the shaders
 const h2=(x,y)=>{let n=Math.imul(x,1597334673)^Math.imul(y,3812015801);n=Math.imul(n^(n>>>15),2246822519);return((n^(n>>>13))>>>8)*5.9604645e-8;};
 const n_=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(h2(i,j),h2(i+1,j),a),mix(h2(i,j+1),h2(i+1,j+1),a),b);};
 // puddles in the ruts: [across the path, z, half width, half length]
 const PUD=[[.37,.10,.12,.55],[-.38,.78,.10,.34],[.35,-2.45,.13,.62],[-.36,-3.9,.12,.5],[.39,-6.4,.14,.85],[-.35,-9.0,.13,.9],[.36,-11.4,.12,.7],[.38,-16.5,.14,1.1],[-.37,-20.4,.14,1.2],[.36,-25.,.14,1.]];
 const ruf=(x,z)=>.30*(n_(x*2.3,z*2.3)-.5)+.12*(n_(x*9,z*9)-.5),edge0=(x,z)=>Math.abs(x-px(z))+ruf(x,z)-.70,   // edge0: without the fork
  fork=(x,z)=>{const q=forkP(x,z);return Math.max(Math.abs(q[1])-q[2],-q[0],q[0]-FORK.L-1)+ruf(x,z);},edge=(x,z)=>Math.min(edge0(x,z),fork(x,z));
 const rel=(x,z)=>{const u=x-px(z),a=Math.abs(u);if(a>1.3||z>90||z<-90)return[0,-9];let h=0;for(const s of[-1,1]){const d=Math.abs(u-s*.38-.05*(n_(z*.55,s*7+20)-.5)),dep=.017+.019*n_(z*.45,s*3+40);h-=dep*sstep(.18,.05,d);h+=.009*Math.exp(-((d-.20)**2)/.0018);}
  h+=.038*sstep(.60,.88,a)*sstep(1.28,1.0,a)+.018*(n_(x*3.1,z*3.1)-.5)+.012*(n_(x*7.3,z*7.3)-.5);let w=-9;
  for(const p of PUD){const r=Math.hypot((u-p[0])/p[2],(z-p[1])/p[3])+.35*(n_(x*5,z*5)-.5);if(r<2){h-=.026*sstep(1.4,.15,r)-.012*sstep(1.1,1.5,r)*sstep(2.0,1.5,r);if(r<1.5)w=WL;}}
  return[h*sstep(1.30,1.12,a),w];};
 const y=(x,z)=>{const r=rel(x,z);return Math.max(r[0],r[1]);},wet=(x,z)=>{const r=rel(x,z);return r[1]-r[0];};
 const G_REL=`vec2 rel(vec2 g){float u=g.x-pathX(g.y),z=g.y,a=abs(u),h=0.;for(int k=0;k<2;k++){float s=k==0?-1.:1.,d=abs(u-s*.38-.05*(n2(vec2(z*.55,s*7.+20.))-.5)),dep=.017+.019*n2(vec2(z*.45,s*3.+40.));h-=dep*smoothstep(.18,.05,d);h+=.009*exp(-(d-.20)*(d-.20)/.0018);}
 h+=.038*smoothstep(.60,.88,a)*smoothstep(1.28,1.0,a)+.018*(n2(g*3.1)-.5)+.012*(n2(g*7.3)-.5);float w=-9.;
 for(int i=0;i<${PUD.length};i++){vec4 p=PUD[i];float r=length((vec2(u,z)-p.xy)/p.zw)+.35*(n2(g*5.)-.5);if(r<2.){h-=.026*smoothstep(1.4,.15,r)-.012*smoothstep(1.1,1.5,r)*smoothstep(2.0,1.5,r);if(r<1.5)w=${WL.toFixed(4)};}}
 return vec2(h*smoothstep(1.30,1.12,a),w);}
`,G_PUD=`const vec4 PUD[${PUD.length}]=vec4[${PUD.length}](${PUD.map(p=>`vec4(${p.map(q=>q.toFixed(3)).join(',')})`).join(',')});
`;
 // first pass: height in metres, how much stone, which stone, how damp
 const FS_H=()=>G_NOISE+G_TPATH+G_PATHE+G_PUD+G_REL+`in vec2 uv;uniform vec2 uZ;layout(location=0)out vec4 o;
// stones of one size: S of them to a metre at most, some of the places empty; they lie half in the earth
void stones(vec2 p,float S,float share,int sd,float sink,float base,inout float H,inout float st,inout float tn){vec2 q=p*S;ivec2 id=ivec2(floor(q));
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 c=id+ivec2(i,j);float r=h12(c+sd);if(r>share)continue;vec2 k=h22(c+sd+17),e=h22(c+sd+53),d=q-vec2(c)-.5-(k-.5)*.7;float a=e.x*6.283,R=mix(.17,.47,e.y*e.y);
  d=vec2(cos(a)*d.x+sin(a)*d.y,cos(a)*d.y-sin(a)*d.x)*vec2(1.,1.2+.7*k.x);float t=atan(d.y,d.x),l=length(d)/(R*(1.+.13*sin(t*2.+e.x*40.)+.10*sin(t*3.+e.y*50.)+.05*sin(t*5.+k.y*60.)));if(l>=1.)continue;
  // a dome with a few flat faces
  float m=min(sqrt(1.-l*l),min(.86+.20*dot(d/R,vec2(cos(k.y*6.3),sin(k.y*6.3))),.90-.24*dot(d/R,vec2(cos(k.x*9.),sin(k.x*9.))))),y=base+(m*.66-sink)*R/S;if(y>H){H=y;st=smoothstep(1.,.86,l);tn=fract(r*97.31+e.y*3.7);}}}
void main(){float z=mix(uZ.x,uZ.y,uv.y),u=(uv.x-.5)*${WD.toFixed(1)};vec2 g=vec2(u+pathX(z),z);vec2 R=rel(g);float a=abs(u),e=pathE(g),wl=R.y,H=R.x,st=0.,tn=0.;
 float rut=smoothstep(.16,.06,abs(a-.38)),up=H-wl,damp=wl>-1.?smoothstep(.040,.002,up):0.;damp=max(damp,.45*rut*smoothstep(.45,.75,n2(vec2(z*.8,sign(u)*5.))));
 // crumbs and clods; smooth where wheels have pressed it and where water stood
 float rough=mix(1.,.42,max(rut,damp));H+=rough*(.0085*(fbm2(g*17.,3)-.5)+.0050*(fbm2(g*61.,3)-.5)+.0022*(n2(g*210.)-.5));{float c=ridge2(g*9.+3.,3);H+=.006*(c-.4)*rough*(1.-rut);}
 // the print of the tyres where the earth was damp
 {float s=u>0.?1.:-1.,x=(abs(u)-.38-.05*s*(n2(vec2(z*.55,s*7.+20.))-.5))/.075;if(abs(x)<1.25){float q=abs(fract((z*8.5+abs(x)*.85*(x>0.?1.:-1.)+(x>0.?.5:0.)))-.5)*2.,t=smoothstep(.34,.58,q)*smoothstep(1.2,.95,abs(x))*smoothstep(.02,.10,abs(x));H-=.0070*t*smoothstep(.34,.62,n2(vec2(z*1.1,s*9.+3.)))*smoothstep(-.004,.006,up+(wl<-1.?1.:0.));}}
 // hoof prints in the middle
 for(int i=0;i<16;i++){float fi=float(i);vec2 c=vec2((h12(ivec2(i,71))-.5)*.34,2.4-fi*.97-.5*h12(ivec2(i,13)));float an=.35*(h12(ivec2(i,5))-.5);vec2 d=vec2(u,z)-c;d=vec2(cos(an)*d.x+sin(an)*d.y,cos(an)*d.y-sin(an)*d.x)/vec2(.052,.062);float r=length(d),v=smoothstep(.34,.10,abs(r-.82))*smoothstep(1.02,.55,d.y);H-=(.010*v+.004*smoothstep(1.05,.6,r))*(.5+.5*h12(ivec2(i,9)));H+=.004*smoothstep(.22,.0,abs(r-1.22));}
 float base=H;float lose=(1.-.80*rut)*(1.-.75*damp)*mix(1.,.35,smoothstep(.0,.25,e)),mid=smoothstep(.22,.05,a)*.7+smoothstep(.50,.66,a);
 stones(g+3.7,9.,.10+.16*lose*mid,31,.30,base,H,st,tn);stones(g,19.,(.10+.34*mid)*lose+.03,7,.26,base,H,st,tn);stones(g+9.1,37.,(.26+.30*mid)*lose+.06,77,.20,base,H,st,tn);stones(g+5.3,74.,(.40+.22*mid)*lose+.12,131,.15,base,H,st,tn);
 // cracks where the mud has dried round the water
 {float c=smoothstep(.62,.92,damp)*0.+smoothstep(.10,.45,damp)*smoothstep(.95,.6,damp);if(c>0.){vec2 w=wor2(g*13.+.6*n2(g*6.));H-=.0065*c*smoothstep(.10,.02,w.y-w.x)*(1.-st);}}
 o=vec4(H,st,tn,wl>-1.?clamp((wl-H)*22.,-1.,1.):-1.);if(wl>-1.&&H<wl)o.w=clamp((wl-H)*22.,0.02,1.);o.w=o.w<=0.?-clamp(damp,0.,1.)*.98-.01:o.w;}`;
 // second pass: colour and water | slope across and along, sun, hollow
 const FS_C=()=>G_NOISE+G_TPATH+G_PATHE+`in vec2 uv;uniform vec2 uZ,uPx;uniform vec3 uSun;uniform sampler2D uH;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
float hh(vec2 m){return textureLod(uH,uv+m*uPx,0.).x;}   // height m metres away
void main(){vec4 s=textureLod(uH,uv,0.);float z=mix(uZ.x,uZ.y,uv.y),u=(uv.x-.5)*${WD.toFixed(1)};vec2 g=vec2(u+pathX(z),z);float h=s.x,st=s.y,tn=s.z,water=max(s.w,0.),damp=water>0.?1.:clamp(-s.w,0.,1.),e=pathE(g);
 vec2 E=1.05/(abs(uPx)*vec2(textureSize(uH,0)));vec2 sl=vec2(hh(vec2(E.x,0.))-hh(vec2(-E.x,0.)),hh(vec2(0.,E.y))-hh(vec2(0.,-E.y)))/(2.*E);
 // hollow: how much higher the earth is round about
 float ao=0.;for(int i=0;i<18;i++){float a=float(i)*2.39996,r=.004+.062*pow((float(i)+.5)/18.,1.5);vec2 m=vec2(cos(a),sin(a))*r;ao+=clamp((hh(m)-h)/r-.06,0.,1.1);}ao=exp(-ao/18.*2.6);
 // the sun over the stones: soft little shadows
 vec2 sd=normalize(uSun.xz);float tl=uSun.y/length(uSun.xz),sh=1.;for(int i=1;i<=14;i++){float r=.0035*float(i)*(1.+.10*float(i));sh=min(sh,1.-smoothstep(-.10,.45,(hh(sd*r)-h)/r-tl));}
 float k=n2(g*1.7)*.5+n2(g*5.1)*.3+n2(g*13.)*.2,f=fbm2(g*47.,3);
 vec3 c=mix(vec3(118.,93.,68.),vec3(168.,140.,108.),smoothstep(.25,.75,k+.35*(f-.5)));c=mix(c,vec3(138.,98.,66.),.45*smoothstep(.5,.8,n2(g*.9+7.)));   // dry earth: dusty and pale on top, reddish in places
 c*=.80+.40*f;c=mix(c,vec3(186.,162.,130.),.40*smoothstep(-.02,.012,h)*smoothstep(.45,.8,n2(g*3.3+3.)));
 // humus and old grass towards the turf
 {float t=smoothstep(-.22,.06,e);c=mix(c,mix(vec3(74.,58.,40.),vec3(112.,94.,60.),f),t*.85);c=mix(c,vec3(84.,96.,46.)*(.6+.7*f),smoothstep(.60,.72,n2(g*8.)*.5+n2(g*31.)*.5)*smoothstep(-.22,.0,e)*.55);}
 // stones, each its own: grey, brown, slate, pale quartz
 {vec3 q=tn<.30?vec3(142.,134.,124.):tn<.52?vec3(120.,104.,88.):tn<.70?vec3(104.,104.,108.):tn<.90?vec3(170.,152.,130.):vec3(206.,200.,188.);q*=.74+.46*fbm2(g*90.+tn*50.,2);q=mix(q,vec3(150.,122.,92.),.35*smoothstep(.55,.2,st));c=mix(c,q*.92,st*.94);}
 // damp earth is darker and richer in colour; under water it is dark and soft
 c=mix(c,c*c/vec3(150.,142.,136.)*.82,damp*.88);if(water>0.)c=mix(c,vec3(70.,58.,42.),.35+.5*water);
 o0=vec4(c/255.,water);o1=vec4(clamp(-sl*.42+.5,0.,1.),mix(sh,1.,water*.8),ao);}`;
 // the shade of the loose stones, laid into the sheet
 const VS_B=`#version 300 es
layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;uniform vec2 uOff;out vec2 vQ;flat out float vK;void main(){vQ=aB;vK=uOff.x+uOff.y;vec2 p=iP.xy+(aB*(vK!=0.?1.5:2.3)+uOff)*iP.z;gl_Position=vec4(p.x/${(WD/2).toFixed(3)},(${Z0.toFixed(2)}-p.y)/${(Z0-Z1).toFixed(2)}*2.-1.,0.,1.);}`;
 const FS_B=`in vec2 vQ;flat in float vK;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;void main(){float r=length(vQ);o0=vec4(1.);o1=vK!=0.?vec4(1.,1.,mix(.06,1.,smoothstep(.45,1.,r)),1.):vec4(1.,1.,1.,mix(.22,1.,smoothstep(.30,1.,r)));}`;
 // ---- loose stones: lumps with flat faces
 const lump=(seed,n)=>{const R=rng(seed),P=[],I=[],t=(1+Math.sqrt(5))/2;let V_=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(V.norm),F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(let k=0;k<n;k++){const m=new Map(),G=[],mid=(a,b)=>{const q=a<b?a+'_'+b:b+'_'+a;if(!m.has(q)){m.set(q,V_.length);V_.push(V.norm(V.add(V_[a],V_[b])));}return m.get(q);};for(const[a,b,c]of F){const d=mid(a,b),e=mid(b,c),f=mid(c,a);G.push([a,d,f],[b,e,d],[c,f,e],[d,e,f]);}F=G;}
  const cut=[...Array(9)].map(()=>[V.norm([R()*2-1,R()*2-.8,R()*2-1]),mix(.52,.88,R())]),o=[R()*9,R()*9,R()*9],sh=[1,mix(.46,.70,R()),mix(.62,.92,R())];
  const Q=V_.map(d=>{let r=1+.22*(noise3(d[0]*1.4+o[0],d[1]*1.4+o[1],d[2]*1.4+o[2])-.5)*2;for(const[n,h]of cut){const c=V.dot(d,n)*r;if(c>h)r*=mix(1,h/c,.86);}r+=.05*(noise3(d[0]*4+o[1],d[1]*4,d[2]*4+o[0])-.5);return[d[0]*r*sh[0],d[1]*r*sh[1],d[2]*r*sh[2]];}),N=Q.map(()=>[0,0,0]);
  for(const[a,b,c]of F){const m=V.cross(V.sub(Q[b],Q[a]),V.sub(Q[c],Q[a]));for(const k of[a,b,c])N[k]=V.add(N[k],m);I.push(a,b,c);}Q.forEach((q,i)=>P.push(...q,...V.norm(N[i])));return[P,I];};
 const VS_ST=()=>`#version 300 es
precision highp float;precision highp sampler2DShadow;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 iP;layout(location=3)in vec4 iQ;uniform mat4 uVP;uniform vec3 uEye,uSun;uniform float uFr;out vec3 vP,vN,vO;out vec3 vK;
`+G_GSH+`vec3 tn(vec3 p){float c=cos(iQ.x),s=sin(iQ.x);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);float a=(iQ.y-.5)*1.1;c=cos(a);s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
void main(){vec3 p=tn(aP)*iP.w;float b=max(uFr-7705.,0.),k=step(.72,iQ.w);// at the blast some of them are thrown out
 float t=b/30.;vec2 o=normalize(iP.xz+1e-3);vec3 fl=vec3(o.x,0.,o.y)*t*(3.+7.*iQ.w)+vec3(0.,max(t*(2.5+4.*iQ.z)-4.9*t*t,0.),0.);p+=iP.xyz+fl*k;vP=p;vN=normalize(tn(aN));vO=aP*(2.+iQ.z*3.)+iQ.z*31.;vK=vec3(iQ.z,clamp(aP.y*.75+.62,0.,1.),1.);gl_Position=uVP*vec4(p,1.);}`;
 const FS_ST=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_GSH+G_MAG+`in vec3 vP,vN,vO,vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 v=normalize(vP-uEye),n=normalize(vN);float ds=length(vP-uEye),fn=smoothstep(9.,2.5,ds),a=n3(vO*2.1),b=mix(.5,n3(vO*7.),fn),c_=mix(.5,n3(vO*21.),fn),tn=vK.x;
 vec3 q=tn<.30?vec3(162.,152.,138.):tn<.55?vec3(146.,124.,102.):tn<.68?vec3(122.,120.,120.):tn<.90?vec3(184.,164.,138.):vec3(212.,204.,190.);vec3 c=q*(.70+.26*a+.24*b+.18*c_);
 c=mix(c,vec3(206.,202.,190.),smoothstep(.03,.0,abs(fract(vO.x*.35+vO.y*.6+.3*a)-.5))*.5*step(.6,fract(tn*13.)));                     // a vein of quartz
 c=mix(c,vec3(168.,170.,132.),smoothstep(.60,.70,n3(vO*1.7+9.))*.55*step(.35,fract(tn*7.))*max(n.y,0.));                                  // lichen
 c=mix(vec3(120.,95.,70.),c,smoothstep(.10,.55,vK.y+.25*(b-.5)));                                                                          // earth clings to its foot
 float nl=max(dot(n,uSun),0.)*gsh(vP+n*.01,.03,.03),ao=smoothstep(-.1,.75,vK.y);vec3 col=D(c.r,c.g,c.b)*(SUNL*1.05*nl+SKYL*(.62+.38*n.y)*ao+vec3(.44,.35,.25)*(.62-.38*n.y)*mix(.5,1.,ao));
 col+=vec3(1.4,1.35,1.2)*pow(max(dot(n,normalize(uSun-v)),0.),22.)*.05*nl;col+=magicOn(vP,.25);oC=vec4(haze(col,vP),1.);oV=vec4(velOf(vP,vec3(0.)),ds,1.);}`;
 // ---- litter: old leaves, straw, twigs, petals that have come to rest. aB: across, along; kind 0 leaf, 1 straw, 2 twig
 const VS_LI=()=>`#version 300 es
precision highp float;precision highp sampler2DShadow;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;layout(location=3)in vec4 iR;uniform mat4 uVP;uniform vec3 uEye,uSun;uniform float uT,uFr;out vec3 vP,vN;out vec2 vQ;out vec4 vK;
`+G_TWIND+G_GSH+`void main(){float k=iR.x,L=iP.w,a=iQ.x,ds=length(uEye-iP.xyz),lift=min(length(wind(iP.xz)),1.2);vec2 b=aB;float w=k<.5?L*.36*pow(max(sin(3.1416*pow(clamp(b.y*.96+.02,0.,1.),.8)),0.),.75):max(k<1.5?.0016:.0026,ds*.0007);
 // it curls up at the sides and at the tip; when the wind comes by it stirs, at the blast it is gone with it
 float cu=iQ.y,x=b.x*w,z=(b.y-.5)*L;vec3 p=k<.5?vec3(x,(b.x*b.x*w*.55+b.y*b.y*L*.30)*cu+.0025,z):vec3(x,.0028+.004*cu*sin(b.y*3.1),z+0.);if(k>.5)p.x+=.012*cu*sin(b.y*4.+iQ.z*6.)*step(1.5,k);
 vec3 n=k<.5?normalize(vec3(-b.x*.9*cu,1.,-b.y*.55*cu)):vec3(b.x*.7,.7,0.);
 float tl=iQ.z*.5-.25+lift*(.9*sin(uT*17.+iQ.w*40.)*.5+.55)*step(k,1.5);float c=cos(tl),s=sin(tl);p=vec3(p.x,c*p.y-s*p.z*sign(1.)+abs(s)*L*.5,s*p.y+c*p.z);n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);c=cos(a);s=sin(a);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);n=vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);
 float t=max(uFr-7705.,0.)/30.;vec2 o=normalize(iP.xz+1e-3);p+=iP.xyz+vec3(o.x,0.,o.y)*(5.+6.*iQ.w)*(1.-exp(-t*2.2))+vec3(0.,(1.6+2.6*iQ.z)*(1.-exp(-t*3.))-1.1*t*t*.35,0.);vP=p;vN=n;vQ=b;vK=vec4(k,iR.y,iR.z,gsh(p+vec3(0.,.01,0.),.04,.03));gl_Position=uVP*vec4(p,1.);}`;
 const FS_LI=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_MAG+`in vec3 vP,vN;in vec2 vQ;in vec4 vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 v=normalize(vP-uEye),n=normalize(vN);float side=dot(n,v)>0.?-1.:1.;n*=side;float t=vK.y,ds=length(vP-uEye);vec3 c;
 if(vK.x<.5){c=t<.34?mix(vec3(150.,104.,54.),vec3(186.,142.,74.),vK.z):t<.60?mix(vec3(108.,72.,44.),vec3(140.,100.,62.),vK.z):t<.84?mix(vec3(196.,164.,72.),vec3(168.,150.,64.),vK.z):vec3(120.,140.,60.);
  float vn=smoothstep(.10,.0,abs(vQ.x)),sv=smoothstep(.16,.02,abs(fract((vQ.y-abs(vQ.x)*.22)*7.)-.5));c*=1.-.22*sv*(1.-vn)*smoothstep(5.,2.,ds)+.18*vn;c*=.80+.35*n2(vQ*vec2(3.,7.)+t*40.);c=mix(c,vec3(84.,56.,38.),smoothstep(.55,1.,abs(vQ.x)+.4*(n2(vQ*6.+t*9.)-.5))*.6);}
 else if(vK.x<1.5)c=mix(vec3(196.,166.,96.),vec3(224.,200.,136.),vK.z);else c=mix(vec3(86.,66.,48.),vec3(128.,106.,82.),vK.z)*(.8+.4*n2(vec2(vQ.y*30.,1.)));
 float nl=dot(n,uSun);vec3 col=D(c.r,c.g,c.b)*(SUNL*(max(nl,0.)+.35*max(-nl,0.))*vK.w+SKYL*(.62+.34*n.y))+vec3(1.2,1.15,1.)*pow(max(dot(n,normalize(uSun-v)),0.),18.)*.05*vK.w;col+=magicOn(vP,.25);oC=vec4(haze(col,vP),1.);oV=vec4(velOf(vP,vec3(0.)),ds,1.);}`;
 // ---- the puddles: what lies on the other side of the mirror is looked for in the finished picture
 const VS_WA=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;uniform mat4 uVP;out vec3 vP;out vec2 vU;void main(){vP=aP;vU=aU;gl_Position=uVP*vec4(aP,1.);}`;
 const FS_WA=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TWIND+`in vec3 vP;in vec2 vU;uniform sampler2D uPmA,uCo,uDi,uFg;uniform vec3 uHer;uniform float uFr;uniform float uDay;/* 1 by day; the night scene leaves it at 0 */out vec4 o;
void main(){float m=texture(uPmA,vU).a;m=smoothstep(.02,.16,m);if(m<=0.)discard;float d=length(vP-uEye);vec2 sc=gl_FragCoord.xy/uRes;float z=texture(uDi,sc).z;if(z>0.&&z<d-.035-.012*d)discard;
 vec3 v=(vP-uEye)/d;vec2 g=vP.xz;float far=smoothstep(9.,2.,d);
 // hardly a ripple; as a ring of wind goes over it, small waves run across
 vec2 w=wind(g);float bw=length(w),t=uT;vec2 rp=(vec2(n2(g*26.+vec2(t*.9,0.)),n2(g*26.+vec2(7.,t*.8)))-.5)*.030*far;rp+=(w/(bw+1e-3))*min(bw,1.2)*.16*sin(dot(g,w/(bw+1e-3))*150.-t*34.)*far+w*.03;
 vec3 n=normalize(vec3(rp.x,1.,rp.y)),r=reflect(v,n);r.y=abs(r.y)+.004;r=normalize(r);
 vec3 c=vec3(0.);bool hit=false;float s=.035;for(int i=0;i<16;i++){vec3 q=vP+r*s;vec4 a=uVP*vec4(q,1.);if(a.w<.05)break;vec2 k=a.xy/a.w*.5+.5;if(k.y>1.||abs(k.x-.5)>.5)break;float e=texture(uDi,k).z,D_=length(q-uEye);if(e>0.&&e<D_&&e>D_-.12-s*.55){c=texture(uCo,k).rgb;hit=true;break;}s*=1.62;}
 if(!hit){vec4 a=uVP*vec4(vP+r*300.,1.);vec2 k=a.xy/a.w*.5+.5;c=a.w>0.?texture(uCo,vec2(clamp(k.x,.004,.996),k.y>.985?.985-min(k.y-.985,.5)*.6:k.y)).rgb:tsky(r);
  // the sky higher up than the picture shows: its clouds stand in the water as well
  float hi=uDay*smoothstep(.96,1.25,k.y);if(hi>0.){vec2 q=r.xz/(r.y+.25);float cl=smoothstep(.44,.64,fbm2(q*4.2+vec2(3.1,uT*.004),5));c=mix(c,mix(mix(c,D(158.,194.,222.),.55),mix(D(190.,200.,222.),D(250.,250.,250.),smoothstep(.5,.75,fbm2(q*7.+9.,4))),cl*.85),hi);}}
 // she hangs over it: her picture on the plane she is in
 {vec3 h=uHer+vec3(0.,.3,0.),N=normalize(vec3(h.x-uEye.x,0.,h.z-uEye.z));float k=dot(h-vP,N)/dot(r,N);if(k>0.&&k<6.){vec4 a=uVP*vec4(vP+r*k,1.);vec2 u=a.xy/a.w*.5+.5;if(a.w>0.&&u.y>0.&&u.y<1.&&abs(u.x-.5)<.5){vec4 f=texture(uFg,u);c=c*(1.-clamp(f.a,0.,1.))+f.rgb;}}}
 float co=max(dot(-v,n),0.),F=.13+.87*pow(1.-co,3.2);vec3 hv=normalize(uSun-v);c+=vec3(2.6,2.4,2.)*pow(max(dot(n,hv),0.),900.)*.8;
 // rain water with silt in it: the mirrored colours are a little dulled, a pale film drifts on it
 vec4 silt=vec4(0.);if(uDay>0.){float fl=smoothstep(.45,.75,fbm2(g*vec2(9.,4.)+vec2(0.,uT*.02),4));c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),.60);c=mix(c,D(196.,196.,184.),.20+.22*fl);
  // thin at its rim, where the wet earth shows through; the deeper, the browner the water over the bed
  float dw=smoothstep(.10,.75,texture(uPmA,vU).a);F*=mix(.40,1.,dw);float ab=(1.-F)*.62*dw*(.80+.35*n2(g*7.));silt=vec4(D(104.,86.,62.)*ab,ab);}
 o=vec4(c*F*m,F*m)+silt*m;}`;
 const init=()=>{if(S)return S;S={loc:new Map()};const vp=gl.getParameter(gl.VIEWPORT),on=[gl.DEPTH_TEST,gl.CULL_FACE,gl.BLEND].map(k=>[k,gl.isEnabled(k)]);on.forEach(([k])=>gl.disable(k));gl.depthMask(true);
  const SUN=TAKEOFF.light(0).uSun,H_=new Prog('pathh',FS_H()),C=new Prog('pathc',FS_C()),an=gl.getExtension('EXT_texture_filter_anisotropic');
  const sheet=(w,h,z1,sun=SUN)=>{const a=new RT(w,h,1,{nearest:true}),b=new RT(w,h,2,{fmt:gl.RGBA8,mips:true});a.bind();fsq(H_,{uZ:[Z0,z1]});b.bind();fsq(C,{uZ:[Z0,z1],uH:a.tex[0],uSun:sun,uPx:[1/WD,1/(z1-Z0)]});gl.deleteTexture(a.tex[0]);gl.deleteFramebuffer(a.fb);a.tex.length=0;a.opt={gone:1};RT.all=RT.all.filter(q=>q.deref()!==a);return b;};
  const finish=b=>{for(const t of b.tex){gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);}RT.all=RT.all.filter(q=>q.deref()!==b);};
  // the loose stones and where they lie
  const R=rng(5151),L=[[],[],[]],B=[];for(let k=0;k<2600&&B.length<560*4;k++){const z=mix(1.9,-11.5,Math.pow(R(),1.25)),u=(R()*2-1)*1.02,x=px(z)+u,e=edge(x,z),a=Math.abs(u),rut=sstep(.16,.07,Math.abs(a-.38));if(e>.14||R()<rut*.93||wet(x,z)>-.004)continue;if(a<.32&&a>.2&&R()<.4)continue;
   const big=R(),r=(.007+.013*R()+.026*Math.pow(big,9))*(e>-.12?1.25:1);L[floor(R()*3)].push(x,rel(x,z)[0]+r*.08,z,r,R()*TAU,R(),R(),R());B.push(u,z,r,0);}
  S.stones=L.map((l,i)=>new Mesh(...(([p,ix])=>[p,[3,3],ix])(lump(31+i*7,1)),l,[4,4]));S.nStone=B.length/4;
  S.near=sheet(1024,4096,Z1);const pb=new Prog('pathb',FS_B,VS_B),mb=new Mesh([-1,-1,1,-1,-1,1,1,1],[2],[0,1,2,2,1,3],B,[4]),shade=(b,sun)=>{const p=pb,m=mb;b.bind();gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);p.use({uOff:[0,0]});m.draw();p.use({uOff:[-sun[0]*.62,-sun[2]*.62]});m.draw();gl.disable(gl.BLEND);gl.bindVertexArray(null);};shade(S.near,SUN);finish(S.near);
  S.far=sheet(512,2048,ZF);finish(S.far);
  // the same path in the light of the direction sun: its shade and slopes [near, far]
  S.lit=sun=>{const n=sheet(1024,4096,Z1,sun),f=sheet(512,2048,ZF,sun);shade(n,sun);finish(n);finish(f);gl.disable(gl.DEPTH_TEST);return{near:n,far:f};};
  // the strip with relief: rows that lie closer where the eye is
  {const zs=[Z0];while(zs.at(-1)>Z1+.05){const z=zs.at(-1);zs.push(z-mix(.034,.13,sstep(-2.5,-12,z)));}zs[zs.length-1]=Z1;const NU=92,a=[],ix=[];for(const z of zs)for(let i=0;i<=NU;i++){const u=(i/NU-.5)*WD,x=px(z)+u;let h=y(x,z);h*=sstep(Z0,Z0-.5,z)*sstep(Z1,Z1+1,z);a.push(x,h,z,0,1,0,3,1);}
   for(let j=0;j<zs.length-1;j++)for(let i=0;i<NU;i++){const o=j*(NU+1)+i;ix.push(o,o+1,o+NU+1,o+1,o+NU+2,o+NU+1);}S.strip=new Mesh(a,[3,3,2],ix);}
  // litter
  {const I=[],R=rng(6262),v=[],ii=[],N=6;for(let i=0;i<=N;i++)v.push(-1,i/N,0,i/N,1,i/N);for(let i=0;i<N;i++)for(let k=0;k<2;k++){const b=i*3+k;ii.push(b,b+1,b+3,b+1,b+4,b+3);}
   for(let k=0;k<620;k++){const z=mix(2.0,-10,Math.pow(R(),1.3)),u=(R()*2-1)*.98,x=px(z)+u;if(wet(x,z)>.004)continue;const q=R(),kind=q<.30?0:q<.86?1:2,l=kind===0?mix(.022,.052,R()):kind===1?mix(.03,.11,R()):mix(.04,.13,R());I.push(x,y(x,z),z,l,R()*TAU,R(),R(),R(),kind,R(),R(),0);}
   S.litter=new Mesh(v,[2],ii,I,[4,4,4]);}
  // the water
  {const v=[],ix=[];for(const[pu,pz,hw,hl]of PUD){if(pz-hl*1.6<Z1)continue;const N=10,o=v.length/5;for(let i=0;i<=N;i++)for(const s of[-1,1]){const z=pz+(i/N*2-1)*hl*1.6,u=pu+s*hw*1.75;v.push(px(z)+u,WL+.0012,z,u/WD+.5,(Z0-z)/(Z0-Z1));}for(let i=0;i<N;i++){const b=o+i*2;ix.push(b,b+1,b+2,b+2,b+1,b+3);}}S.wat=new Mesh(v,[3,2],ix);}
  S.p={s:new Prog('pstone',FS_ST(),VS_ST()),l:new Prog('plitter',FS_LI(),VS_LI()),w:new Prog('pwater',FS_WA(),VS_WA),c:new Prog('phalf','in vec2 uv;uniform sampler2D uC,uD;layout(location=0)out vec4 a;layout(location=1)out vec4 b;void main(){a=texture(uC,uv);b=texelFetch(uD,ivec2(gl_FragCoord.xy)*2,0);}')};gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(...vp);on.forEach(([k,v])=>v&&gl.enable(k));return S;};
 // the sheets for the program that is in use: units of their own, so that whoever draws the ground need not know of them
 const bind=()=>{const s=init(),p=gl.getParameter(gl.CURRENT_PROGRAM);let l=s.loc.get(p);if(!l)s.loc.set(p,l=['uPmA','uPmB','uPmC','uPmD'].map(n=>gl.getUniformLocation(p,n)));[...s.near.tex,...s.far.tex].forEach((t,i)=>{if(!l[i])return;gl.activeTexture(gl.TEXTURE12+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(l[i],12+i);});gl.activeTexture(gl.TEXTURE0);};
 return{px,edge,edge0,fork,y,wet,rel,Z0,Z1,init,src:{FS_ST,VS_ST,FS_LI,VS_LI,FS_WA,VS_WA},get S(){return S;},
  wrap(m){init();return{m,draw(){bind();m.draw();S.strip.draw();}};},
  // stones and litter on it (with the uniforms of the glade)
  draw(f,U){const s=init();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);s.p.s.use(U);for(const m of s.stones)m.draw();s.p.l.use(U);s.litter.draw();gl.bindVertexArray(null);},
  water(f,cam,pc,U){POST.fg.resolve();const s=init(),E=POST.env,w=W>>1,h=H>>1;if(!s.cp)s.cp=new RT(w,h,2,{});const c=s.cp;
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);c.bind();fsq(s.p.c,{uC:E.tex[0],uD:E.tex[1]});
   gl.bindFramebuffer(gl.FRAMEBUFFER,E.fb);gl.viewport(0,0,E.w,E.h);gl.drawBuffers(E.at.map((a,i)=>i?gl.NONE:a));gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);s.p.w.use({...U,uPmA:s.near.tex[0],uCo:c.tex[0],uDi:c.tex[1],uFg:POST.fg.tex[0],uRes:[E.w,E.h]});s.wat.draw();gl.disable(gl.BLEND);gl.drawBuffers(E.at);gl.bindVertexArray(null);POST.fg.bind();}};})();
