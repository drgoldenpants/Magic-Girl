// ---------- the old trees of the deep wood (the one flight only): trunks with roots, bark, moss and lichen, great limbs, and what lies under them ----------
// Used on both sides of the door: in world V (38l_canopy.js) by the light of the valley that falls between the crowns, in world L (38_forest.js) by the light of its mist.
// A tree is wood (here) and leaves (kinds 12-14 of 38l_a_trees.js), both with height 1 and the foot at 0. Per tree the same 16 numbers as there.
const OLDWOOD=(()=>{let S=null;const N_=R=>()=>Math.sqrt(-2*Math.log(1-R()*.999999))*cos(TAU*R());
 // ---- surfaces, drawn once, each about a metre wide and without an edge: normal across and along, height, tone
 const FS_TILE=`in vec2 uv;uniform float uKind;out vec4 o;
float hs(vec2 p,float s){uvec2 q=uvec2(ivec2(p)+ivec2(int(s)*37+11,int(s)*91+5));q=q*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n^=n>>15;n*=2246822519u;return float(n>>8)/16777216.;}
float vn(vec2 p,vec2 r,float s){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,r),b=mod(i+1.,r);return mix(mix(hs(a,s),hs(vec2(b.x,a.y),s),f.x),mix(hs(vec2(a.x,b.y),s),hs(b,s),f.x),f.y);}
float fb(vec2 p,vec2 r,float s){return vn(p,r,s)*.5+vn(p*2.,r*2.,s+1.)*.27+vn(p*4.,r*4.,s+2.)*.15+vn(p*8.,r*8.,s+3.)*.08;}
// distance to the nearest point and to the edge between two of them, number of the cell
vec3 cl(vec2 p,vec2 r,float s,float j){vec2 i=floor(p),f=p-i;float a=9.,b=9.,n=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,r),e=g+.5+j*(vec2(hs(c,s),hs(c,s+7.))-.5)-f;float d=length(e);if(d<a){b=a;a=d;n=hs(c,s+13.);}else b=min(b,d);}return vec3(a,b-a,n);}
vec2 hgt(vec2 u){
 if(uKind<.5){// furrowed: ridges that part and meet again, broken across into plates
  vec2 w=vec2(fb(u*vec2(4.,3.),vec2(4.,3.),1.)-.5,fb(u*vec2(5.,4.),vec2(5.,4.),4.)-.5);vec2 p=u*vec2(11.,3.)+w*vec2(2.6,1.2);vec3 c=cl(p,vec2(11.,3.),20.,.95),d=cl(u*vec2(24.,11.)+w*3.,vec2(24.,11.),30.,.9);float e=smoothstep(.02,.42,c.y),k=smoothstep(.0,.20,d.y);
  float f=fb(u*vec2(40.,10.)+w*4.,vec2(40.,10.),40.);return vec2(e*(.62+.20*c.z)*(.72+.28*k)+.22*(f-.5)*(.4+.6*e)+.10*d.z*e,c.z*.45+d.z*.35+f*.2);}
 if(uKind<1.5){// scales of a spruce: thin round flakes that lie over each other
  vec2 w=vec2(fb(u*vec2(6.,5.),vec2(6.,5.),2.)-.5,fb(u*vec2(6.,5.),vec2(6.,5.),6.)-.5);float h=0.,t=0.;for(int i=0;i<3;i++){float q=float(i);vec2 r=vec2(13.,9.)*(1.+q*.62);r=floor(r);vec3 c=cl(u*r+w*(2.2+q),r,50.+q*9.,.95);float l=(c.z*.6+.4)*smoothstep(.0,.16,c.y)*(1.-.35*c.x);if(l>h){h=l;t=c.z;}}
  float f=fb(u*vec2(34.,26.),vec2(34.,26.),60.),g=fb(u*vec2(3.,2.),vec2(3.,2.),66.);return vec2(h*.80+.20*(f-.5)+.12*(g-.5),t*.6+f*.25+g*.15);}
 // moss: cushions of many small shoots
 vec2 w=vec2(fb(u*7.,vec2(7.),3.)-.5,fb(u*7.,vec2(7.),8.)-.5);vec3 a=cl(u*9.+w*1.6,vec2(9.),70.,.95),b=cl(u*26.+w*2.,vec2(26.),80.,.95),c=cl(u*70.+w*3.,vec2(70.),90.,.95);float s=fb(u*vec2(90.,90.),vec2(90.),95.);
 return vec2((1.-a.x*a.x)*.40+(1.-b.x)*.24*(.6+.6*b.z)+(1.-c.x*1.1)*.26+.16*(s-.5),a.z*.35+b.z*.35+c.z*.30);}
void main(){float e=1./1024.;vec2 h=hgt(uv),x=hgt(uv+vec2(e,0.)),y=hgt(uv+vec2(0.,e));float k=uKind<.5?.030:uKind<1.5?.011:.022;vec3 n=normalize(vec3((h.x-x.x)*k/e,(h.x-y.x)*k/e,1.));o=vec4(n.xy*.5+.5,clamp(h.x,0.,1.),clamp(h.y,0.,1.));}`;
 function tiles(){const p=new Prog('owtile',FS_TILE),e=gl.getExtension('EXT_texture_filter_anisotropic');gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);return[0,1,2].map(k=>{const r=new RT(1024,1024,1,{fmt:gl.RGBA8,mips:true,repeat:true});r.bind();fsq(p,{uKind:k});gl.bindTexture(gl.TEXTURE_2D,r.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.deleteFramebuffer(r.fb);return r.tex[0];});}
 // ---- what a trunk is made of. uv: metres round it and along it, T: along it, N: out of it, kind 0 furrowed (oak, larch, old beech) 1 scaly (spruce, fir) 2 smooth (beech) 3 old bare wood 4 earth 5 stone, mo: how mossy the place is (0-1), d: distance
 const BARK=`uniform sampler2D uBkF,uBkS,uBkM;uniform highp sampler3D uNoise;
struct Skin{vec3 k,n;float cav,moss;};
Skin skin(vec3 p,vec2 uv,vec3 T,vec3 N,float kind,float mo,float d){Skin s;vec3 B=normalize(cross(T,N));float fine=smoothstep(26.,5.,d);vec4 q=texture(uNoise,p*.13),r=texture(uNoise,p*.55+.3),b=kind>.5&&kind<1.5?texture(uBkS,uv*vec2(1.,.8)):texture(uBkF,uv*(kind<.5?vec2(2.,1.):vec2(1.,.8))),m=texture(uBkM,uv*vec2(2.,1.6)+vec2(q.a,q.g)*.25);
 float am=kind>1.5?.22:1.,h=mix(.5,b.b,am);vec3 k=kind<.5?mix(vec3(.028,.021,.016),vec3(.205,.168,.132),h*h*1.15):kind<1.5?mix(vec3(.034,.024,.019),vec3(.215,.160,.125),h*h*1.2):mix(vec3(.10,.10,.088),vec3(.215,.215,.190),b.a*.5+r.b*.5);
 if(kind>2.5)k=kind<3.5?mix(vec3(.050,.034,.022),vec3(.225,.165,.105),b.a*.45+r.b*.55):kind<4.5?mix(vec3(.034,.024,.016),vec3(.140,.098,.062),b.a*.4+r.b*.6):mix(vec3(.080,.084,.080),vec3(.240,.236,.215),b.a*.4+r.b*.6);
 k*=mix(vec3(.82,.88,.98),vec3(1.16,1.02,.86),b.a)*(.72+.56*q.b);
 // algae and dust of lichen on the weather side, crusts of lichen in groups
 float g=smoothstep(.40,.66,q.b*.55+r.b*.45);k=mix(k,k*vec3(.62,.98,.52)+vec3(.006,.018,.004),g*.60);float li=smoothstep(.565,.60,texture(uNoise,p*1.7+.6).b*.55+r.a*.10+q.b*.35+.04*(h-.5))*smoothstep(.48,.62,q.b+.10*N.y);k=mix(k,mix(vec3(.25,.29,.235),vec3(.42,.45,.36),b.a)*(.65+.5*h),li*.75*(1.-g*.4));
 vec2 a=(b.xy*2.-1.)*am;s.cav=mix(.34,1.,smoothstep(.02,.55,mix(.6,b.b,am)));
 // moss: first in the cracks and on what looks up, then over everything
 float w=mo*1.25+N.y*.42+(q.b-.5)*1.7+(r.b-.5)*1.1-.62;w=smoothstep(-.04,.16,w-(kind>1.5?0.:(b.b-.5)*.30)+(m.b-.5)*.42);
 vec3 mk=mix(vec3(.012,.026,.006),vec3(.105,.170,.026),clamp(m.b*1.25-.18,0.,1.))*mix(vec3(.80,.95,1.05),vec3(1.22,1.05,.75),clamp(m.a*.5+q.a*.9-.2,0.,1.));k=mix(k,mk,w);a=mix(a,(m.xy*2.-1.)*1.15,w);s.cav=mix(s.cav,mix(.42,1.05,m.b),w);
 s.k=k;s.moss=w;s.n=normalize(N+(B*a.x+T*a.y)*mix(.35,1.,fine)+N*w*.25);return s;}
`;
 // ---- shapes. A vertex: place 3, how open it lies | normal 3, how mossy | along 3, kind | metres round and along (parts of the height), 2
 const NV=14,put=(o,p,ao,n,mo,t,kd,u,v)=>o.v.push(p[0],p[1],p[2],ao,n[0],n[1],n[2],mo,t[0],t[1],t[2],kd,u,v);
 // a tube through the points P with the radii Q, seg round; R(i,h): change of the radius; ko: place of the first point along it
 const tube=(o,P,Q,seg,rk,{ao=()=>1,mo=()=>.4,kd=0,f=null,rep=0,s0=0}={})=>{const m=P.length,b=o.v.length/NV;let s=null,L=s0;const ring=[];
  for(let i=0;i<m;i++){const a=V.norm(V.sub(P[min(i+1,m-1)],P[max(i-1,0)]));if(!s)s=V.norm(V.cross(a,abs(a[1])>.8?[1,0,.2]:[0,1,.1]));s=V.norm(V.mad(s,a,-V.dot(s,a)));const u=V.cross(a,s);if(i)L+=V.len(V.sub(P[i],P[i-1]));const c=[];for(let k=0;k<=seg;k++){const h=(k%seg)/seg*TAU,d=V.add(V.mul(s,cos(h)),V.mul(u,sin(h))),r=Q[i]*(f?f(i,h,d,P[i]):1);c.push([V.mad(P[i],d,r),d,h]);}ring.push({c,a,L});}
  const rp=max(1,rep||Math.round(Q[0]*TAU*28/1.0));
  for(let i=0;i<m;i++){const{c,a,L:l}=ring[i];for(let k=0;k<=seg;k++){const x=ring[min(i+1,m-1)].c[k][0],y=ring[max(i-1,0)].c[k][0],z=c[(k+1)%seg][0],w=c[(k-1+seg)%seg][0];let n=V.norm(V.cross(V.sub(z,w),V.sub(x,y)));if(V.dot(n,c[k][1])<0)n=V.mul(n,-1);if(!(V.len(n)>.5))n=c[k][1];put(o,c[k][0],ao(i/(m-1),c[k][0]),n,mo(i/(m-1),c[k][0],n),a,kd,k/seg*rp,l);}}
  for(let i=0;i<m-1;i++)for(let k=0;k<seg;k++){const a=b+i*(seg+1)+k;o.I.push([rk,a,a+1,a+seg+1],[rk,a+1,a+seg+2,a+seg+1]);}};
 // ---- an old tree. o: r0 radius of the trunk, yf where it parts, nl number of leaders, low limbs. Gives the wood and, as boughs of leaves, the crown (vertices as in 38l_a_trees.js)
 function giant(seed,q,strip){const R=rng(seed*211+17),g=N_(R),w={v:[],I:[]},c={v:[],I:[]},kd=q.kd||0,ph=R()*TAU,ax=y=>[(sin(y*5.2+ph)*.012+g()*0)*min(1,y*4),y,(cos(y*4.3+ph*1.7)*.012)*min(1,y*4)],r0=q.r0;
  const lob=[];const nr=q.roots||6;for(let i=0;i<nr;i++)lob.push([(i+.35*(R()-.5))/nr*TAU+ph,.55+.75*R(),.25+.16*R()]);
  const flare=(y,h)=>{let m=0;for(const l of lob){let d=abs(h-l[0])%TAU;if(d>PI)d=TAU-d;m=max(m,l[1]*exp(-((d/l[2])**2)));}return 1+exp(-max(y,0)/.030)*(.22+1.05*m);};
  const Y=[-.012,0,.004,.010,.018,.030,.045,.064,.088,.118,.155,.20,.25,q.yf*.92,q.yf+.01].filter((y,i,a)=>i===0||y>a[i-1]+.003),rt=y=>r0*(1-.30*min(1,max(y,0)/q.yf))*(1+.10*exp(-(((y-q.yf)/.03)**2)));
  tube(w,Y.map(ax),Y.map(rt),24,0,{kd,rep:q.rep||Math.max(2,Math.round(r0*TAU*28*.8)),ao:(t,p)=>mix(.45,1,sstep(-.005,.05,p[1])),mo:(t,p)=>mix(q.moss,.18,sstep(.02,.34,p[1])),f:(i,h,d,p)=>flare(Y[i],h)*(1+.16*(noise3(cos(h)*1.6+seed,sin(h)*1.6,Y[i]*16+3)-.5)+.07*(noise3(cos(h)*4+seed,sin(h)*4+9,Y[i]*44)-.5))});
  // roots that leave the trunk and run into the ground
  for(const l of lob){let a=l[0],d=r0*(1.0+l[1]*.6),r=r0*.30*(.6+.6*l[1]),x=ax(0);const P=[],Q=[],n=5+floor(R()*2);const bs=(()=>{const s0=V.norm(V.cross([0,1,0],[1,0,.2]));return h=>V.add(V.mul(s0,cos(h)),V.mul(V.cross([0,1,0],s0),sin(h)));})();for(let i=0;i<n;i++){const dir=bs(a),y=i===0?.010*l[1]+.003:i===n-1?-r*1.6:.0010-.10*r+(R()-.6)*.0022;P.push([x[0]+dir[0]*d,y,x[2]+dir[2]*d]);Q.push(r);d+=(.016+.018*R())*(1+l[1]*.5);a+=g()*.16;r*=.78;}tube(w,P,Q,8,.05,{kd,rep:1,ao:()=>.72,mo:()=>q.moss*1.12,f:(i,h)=>1+.25*(noise3(cos(h)*2+seed,sin(h)*2+i*.9,a*3)-.5)});}
  // limbs
  const up=q.up??.22,leaf=(p,d,l,rk,A)=>{const u=V.norm(V.add([g()*.40,.9,g()*.40],V.mul(d,.25))),e=V.norm([d[0]+g()*.25,d[1]*.6-.08+g()*.2,d[2]+g()*.25]);strip(c,[p,V.add(V.mad(p,e,l*.5),[0,.02*l,0]),V.add(V.mad(p,e,l),[0,-.10*l,0])],u,l*.70,rad(8+14*R()),R()<.5?8:9,rk,[A*.6,A],[.4,1],1);};
  const limb=(p,d,L,r,lv,rk)=>{const n=lv===0?7:lv===1?5:3,P=[p],Q=[r];let D=d.slice(),x=p;const tw=[g()*.22,0,g()*.22];for(let i=0;i<n;i++){D=V.norm([D[0]+g()*.17+tw[0]*.4,D[1]+g()*.14+(lv<2?up:.05)*(D[1]<.55?1:-.4)*.5,D[2]+g()*.17+tw[2]*.4]);x=V.mad(x,D,L/n);P.push(x);Q.push(r*Math.pow(1-(i+1)/n*.80,.9));}
   const hy=p[1];tube(w,P,Q,lv===0?12:lv===1?8:5,rk,{kd,rep:lv<2?0:1,ao:()=>lv<2?.92:.85,mo:()=>lv===0?.30:lv===1?mix(q.moss*.85,.2,sstep(.15,.5,hy)):.16,f:lv<2?(i,h)=>1+.20*(noise3(cos(h)*1.7+seed,sin(h)*1.7+lv*5,i*1.4+p[0]*90)-.5):null});
   const at=t=>{const k=clamp(t,0,.9999)*n,i=k|0;return[V.mix(P[i],P[i+1],k-i),V.norm(V.sub(P[i+1],P[i])),mix(Q[i],Q[i+1],k-i)];};
   if(lv<2){const m=lv===0?q.b1:q.b2,a0=R()*TAU;for(let i=0;i<m;i++){const t=i===m-1?.97:mix(lv?.28:.30,.93,(i+.8*R())/m),[b,e,rr]=at(t),s=V.norm(V.cross(e,abs(e[1])>.8?[1,0,0]:[0,1,0])),u=V.cross(s,e),a=a0+i*2.39996+g()*.3,an=rad(lv?mix(58,34,t):mix(62,36,t))*(i===m-1?.35:1),o=V.add(V.mul(s,cos(a)),V.mul(u,sin(a))),dd=V.norm(V.add(V.mul(e,cos(an)),V.mul(o,sin(an))));limb(b,dd,L*(lv?.50:.56)*(1.08-.50*t)*(.8+.4*R()),max(.0011,rr*(lv?.52:.60)),lv+1,lv?.42+.5*R():.10+.25*R());}}
   if(lv===2||lv===1){const m=lv===2?q.lv:3;for(let i=0;i<m;i++){const t=i===m-1?1:mix(lv===2?.15:.45,.95,(i+R()*.8)/m),[b,e]=at(t),s=V.norm(V.cross(e,[0,1,.01])),sd=i%2?1:-1,k=i===m-1?.1:.9,dd=V.norm(V.add(V.add(e,V.mul(s,sd*k)),[0,g()*.2,0]));leaf(V.mad(b,dd,-.004),dd,q.ls*(.72+.5*R()),.03+.95*R(),mix(.42,1,sstep(.18,.75,b[1]))*(.75+.25*R()));}}};
  const top=ax(q.yf);for(let i=0;i<q.nl;i++){const a=ph+i/q.nl*TAU+g()*.25,s=rad(q.sp*(.75+.5*R())*(i===0&&q.nl>2?.45:1));limb(V.mad(top,[cos(a),0,sin(a)],r0*.22),V.norm([cos(a)*sin(s),cos(s),sin(a)*sin(s)]),(1-q.yf)*(.86-.16*R()),r0*.66*(1-.10*i),0,.01+i*.01);}
  for(let i=0;i<q.low;i++){const y=mix(.13,q.yf*.92,(i+.5*R())/q.low),a=ph+1.1+i*2.39996+g()*.3,p=ax(y);limb(V.mad(p,[cos(a),0,sin(a)],r0*.45),V.norm([cos(a),.22+.30*R(),sin(a)]),.15+.10*R(),r0*(.26+.12*R()),1,.02+i*.01);}
  return{w,c};}
 // the forms of the old trees: thick mossy one with low limbs, tall one, crooked one
 const FORM=[{r0:.0215,yf:.30,nl:3,sp:30,low:4,b1:6,b2:5,lv:4,ls:.050,moss:.78,roots:7},{r0:.0175,yf:.42,nl:2,sp:20,low:3,b1:7,b2:5,lv:4,ls:.048,moss:.60,roots:6,kd:2},{r0:.0240,yf:.22,nl:3,sp:38,low:3,b1:6,b2:5,lv:4,ls:.050,moss:.90,roots:7,up:.30}];
 const GB={wood:null,crown:null};const grow=strip=>{if(!GB.crown){const L=FORM.map((q,i)=>giant(i+1,q,strip));GB.wood=L.map(l=>l.w);GB.crown=L.map(l=>l.c);}return GB;};
 // ---- drawing
 const VS=`#version 300 es
precision highp float;layout(location=0)in vec4 aP;layout(location=1)in vec4 aN;layout(location=2)in vec4 aG;layout(location=3)in vec2 aC;layout(location=4)in vec4 aT;layout(location=5)in vec4 aU;layout(location=6)in vec4 aV;layout(location=7)in vec4 aW;
uniform mat4 uVP,uPVP;uniform vec3 uEye,uOf,uOfP;uniform vec3 uWi;uniform float uKs;uniform vec4 uLod;out vec3 vP,vN,vG,vO;out vec4 vM;out vec2 vU;out vec4 vC,vPC;flat out vec2 vI;
vec3 sway(vec3 p,float f){float y=clamp((p.y-aT.y)/aT.w,0.,1.),t=f/30.,r=aV.y,a=y*y*aT.w*.0085;return vec3(sin(t*1.25+r*7.+aT.x*.21),0.,sin(t*1.05+r*5.+aT.z*.19))*a*(.7+.5*sin(t*.37+aT.x*.05));}
void main(){float s=sin(aV.y),c=cos(aV.y),h=aT.w,w=h*aV.x;vec3 p=vec3((aP.x*c+aP.z*s)*w,aP.y*h,(aP.z*c-aP.x*s)*w)+aT.xyz,g=p;vN=vec3(aN.x*c+aN.z*s,aN.y,aN.z*c-aN.x*s);vG=vec3(aG.x*c+aG.z*s,aG.y,aG.z*c-aG.x*s);if(uWi.z>0.){p+=sway(g,uWi.x)*uWi.z;g+=sway(g,uWi.y)*uWi.z;}
 vP=p;vO=vec3(aP.x*aV.x,aP.y,aP.z*aV.x)*h*uKs+vec3(aV.y*13.7,aV.y*5.1,aV.y*9.3);vM=vec4(aP.w,aN.w,aG.w,p.y-aT.y);vU=vec2(aC.x,aC.y*h*uKs);vI=vec2(aU.x,1.-smoothstep(uLod.x,uLod.y,length(uEye-uOf-aT.xyz-vec3(0.,h*.55,0.))));vC=uVP*vec4(p+uOf,1.);vPC=uPVP*vec4(g+uOfP,1.);gl_Position=vC;}`;
 const VAR='in vec3 vP,vN,vG,vO;in vec4 vM;in vec2 vU;in vec4 vC,vPC;flat in vec2 vI;uniform vec3 uEye,uOf;';
 // velocity and depth as the land of the glowing wood writes them (29_land.js)
 const VELO=`vec4 velW(vec4 a,vec4 b){return vec4(clamp((a.xy/a.w-b.xy/max(b.w,.03))*.5,-1.5,1.5),a.w,1.);}
`;
 const FS_DEP='out vec4 o;void main(){o=vec4(1.);}';
 const mesh=(w,lods)=>{const g=gl;w.I.sort((a,b)=>a[0]-b[0]);const n=lods.map(r=>{const k=w.I.findIndex(t=>t[0]>r);return(k<0?w.I.length:k)*3;}),m={vao:g.createVertexArray(),n,nv:w.v.length/NV};g.bindVertexArray(m.vao);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(w.v),g.STATIC_DRAW);[[4,0],[4,4],[4,8],[2,12]].forEach(([c,o],l)=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,c,g.FLOAT,false,NV*4,o*4);});
  m.ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,m.ib);for(let i=0;i<4;i++){g.enableVertexAttribArray(4+i);g.vertexAttribPointer(4+i,4,g.FLOAT,false,64,i*16);g.vertexAttribDivisor(4+i,1);}const e=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(w.I.flatMap(t=>t.slice(1))),g.STATIC_DRAW);g.bindVertexArray(null);return m;};
 // mist and light of the glowing wood (38_forest.js), in V turned into the light of its own picture (uLut), uGl: how far the eye is used to it
 const GLOW=()=>LFOG.replace('vec4 haze(','vec4 lhaze(')+`uniform sampler2D uAmbT;uniform vec3 uTint;uniform mat4 uRL;uniform vec4 uDoor,uDoorN;uniform vec2 uGl;/* how much of the glow the eye takes in, and how much of its blue: from the sun a wood is only dark green shade */
vec3 look(vec3 c){return mix(dot(c,vec3(.25,.45,.30))*vec3(.50,.86,.62),c,uGl.y)*uGl.x;}
vec3 glowOn(vec3 n){return uTint*dot(textureLod(uAmbT,fuv(mat3(uRL)*n),0.).rgb,vec3(1.2,.8,.25))*1.9;}
float glowAt(vec3 p){return smoothstep(-60.,-14.,dot(p-uDoor.xyz,uDoorN.xyz));}
float dayAt(vec3 p){return smoothstep(-1.,-20.,dot(p-uDoor.xyz,uDoorN.xyz));}
`,LUT=`uniform sampler2D uLut;vec3 toV(vec3 c){c=pow(max(c,0.)*.05,vec3(1./3.))*(255./256.)+.5/256.;return vec3(texture(uLut,vec2(c.r,.5)).r,texture(uLut,vec2(c.g,.5)).g,texture(uLut,vec2(c.b,.5)).b);}
`;
 // how the wood gives the light back: k of the mist (all round, but more from where it is bright), a soft gleam where one looks along it
 const FS_DAY=()=>G_IM+G_IV+VAR+FIRWOOD.LIGHT+GLOW()+LUT+BARK+`layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 E=uEye-uOf-vP;float z=length(E);vec3 v=E/z,N=normalize(vN);Skin s=skin(vO,vU,normalize(vG),N,vM.z,vM.y,z);float cl=uLvW.w>0.?lvSun(vP.xz):1.,ao=vM.x*s.cav,q=dayAt(vP),g=glowAt(vP);vec3 A=air(vP+N*.9),c=vec3(0.);
 if(q>0.){float sh=sunSee(vP+N*.06,.10)*cl,nl=dot(s.n,uSunD);c=s.k*(uSunC*3.1*(max(nl,0.)+s.moss*.18*smoothstep(-.5,.3,nl))*sh+(vec3(.40,.56,.62)*A.r*(.62+.38*s.n.y)+vec3(.30,.46,.12)*A.g*1.3+.012)*ao)*q;}
 if(g>0.)c+=toV(look(s.k*glowOn(s.n)*ao*g));if(vI.y<.05)discard;oC=vec4(haze(c,z,0.),vI.y);oV=vec4(vel(vC,vPC),z,FLAG);}`;
 const FS_GLOW=()=>VAR+GLOW()+BARK+VELO+`layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 e=vP-uEye;float z=length(e);vec3 v=-e/z,N=normalize(vN);vec4 hz=lhaze(-v,z);Skin s=skin(vO,vU,normalize(vG),N,vM.z,vM.y,z*uKs);vec3 c=s.k*glowOn(s.n)*vM.x*s.cav;if(vI.y<.05)discard;oC=vec4(c*hz.a+hz.rgb,vI.y);oV=velW(vC,vPC);}`;
 const init=()=>{if(S)return S;S={tile:tiles()};const G=grow_();S.m=G.wood.map(w=>mesh(w,[.40,.72,2]));S.dep=new Prog('owdep',FS_DEP,VS);S.day=new Prog('owday',FS_DAY().replace('FLAG','2.'),VS);return S;};
 const rows=(B,l0)=>{init().m.forEach((m,i)=>{for(let l=2;l>=0;l--){const d=B[i][l];if(!d||!d.length)continue;gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,m.n[l],gl.UNSIGNED_INT,0,d.length/16);}});gl.bindVertexArray(null);};
 const tex=()=>{const t=init().tile;return{uBkF:t[0],uBkS:t[1],uBkM:t[2],uNoise:NOISE3};};
 // ---- where they stand in the rooms of L: the filler trees of the film give the places. Old ones far enough apart, between them slender young beeches; each is turned so that no limb comes near her way
 const PT=[],pts=k=>PT[k]||=(()=>{const G=grow_(),o=[],c=G.crown[k].v,w=G.wood[k].v;for(let i=0;i<c.length;i+=45)o.push(c[i],c[i+1],c[i+2]);for(let i=0;i<w.length;i+=NV*3)o.push(w[i],w[i+1],w[i+2]);return new Float32Array(o);})(),grow_=()=>{FIRWOOD.models();return GB;},
  fits=(k,x,y,z,h,w,T,P,bd)=>{const s=pts(k),c=cos(T),e=sin(T),R=.40*h*w,N=P.filter(p=>Math.hypot(p[0]-x,p[2]-z)<R);let m=1e18;if(N.length)for(let i=0;i<s.length;i+=3){const X=(s[i]*c+s[i+2]*e)*h*w+x,Y=s[i+1]*h+y,Z=(s[i+2]*c-s[i]*e)*h*w+z;for(const p of N){const d=(X-p[0])**2+(Y-p[1])**2+(Z-p[2])**2;if(d<m){m=d;if(m<bd*bd)return sqrt(m);}}}return sqrt(m);};
 const PL=[],place=i=>PL[i]||=(()=>{const W_=SCENES.L.room(i).W,sc=W_.sc,L=[],P=W_.path.map(p=>[p[0],p[1],p[2]]);if(i===0){const Q=CANOPY.toL(),t=CANOPY.track();for(let k=t.N-112;k<=t.N;k+=2)P.push(Q.pt([t.X[k][0],t.Y[k],t.X[k][1]]));}
  for(const a of W_.trees){const[x,y,z]=a,Q=sc.q(z),u=hash1(floor(x*7.1)*13+floor(z*5.3)*3.1),u2=hash1(u*91.7+3),u3=hash1(u*37.3+5);let dO=1e9,dY=1e9,d=1e9;for(const b of L){const e=Math.hypot(b.x-x,b.z-z)/Q;if(b.k>11)dO=min(dO,e);else dY=min(dY,e);}for(const p of P)d=min(d,Math.hypot(p[0]-x,p[2]-z)/Q);
   if(dO>6.6&&d>2.6){const k=floor(u*2.999),h=mix(23,30,u2)*Q,w=mix(.94,1.16,u3);let bt=0,bd=0;for(let j=0;j<12;j++){const T=(u+j/12)*TAU,c=fits(k,x,y,z,h,w,T,P,bd);if(c>bd){bd=c;bt=T;}}if(bd>1.5*Q){L.push({x,y:y-.12*Q,z,h,k:12+k,T:bt,w,b:0,u,Q});continue;}}
   if(dO>2.1&&dY>2.6&&d>2.4&&u2<.60){const h=mix(12,19,u3)*Q,b=mix(.36,.52,u),r=.26*h*.8+1.2*Q;if(P.some(p=>Math.hypot(p[0]-x,p[2]-z)<r&&p[1]-y>b*h-1.5*Q))continue;L.push({x,y:y-.08*Q,z,h,k:7+floor(hash1(u*11.9)*2.999),T:u*TAU,w:.8,b,u,Q});}}
  /* one tree at the way out: a long bough of it lay across the sky just over the flowers, its foot out of sight (1068-1092) */return i===2?L.filter(t=>Math.hypot(t.x-7.4,t.z+27.2)>.2):L;})();
 return{FORM,FS_DAY,FS_GLOW,grow,place,init,BARK,GLOW,LUT,VELO,VS,VAR,tex,rows,tube,put,NV,mesh,
  // B: [form][detail] -> rows of 16 numbers
  draw(B,p,U){const s=init(),q=p==='glow'?s.glow||=new Prog('owglow',WOODEDGE.glow(FS_GLOW()),VS):s.day;q.use({uKs:1,...U,...(p==='day'?FIRWOOD.light():{}),...tex()});gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);rows(B);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);},
  // the trees of room i, seen by cam (38_forest.js)
  room(i,U,vis,cam,f){const q=1/cam.ks,B=FIRWOOD.models().map(()=>[[],[],[]]),vw=LWOOD.view;for(const t of place(i)){if(vw&&!vw.tree([t.x,t.y,t.z]))continue;const d=Math.hypot(t.x-cam.pos[0],t.z-cam.pos[2]);if(d>50*q||!vis([t.x,t.y+t.h*.5,t.z],t.h*.62))continue;const l=Math.hypot(d,t.y+t.h*.4-cam.pos[1])*cam.ks;B[t.k][l>34?0:l>20?1:2].push(t.x,t.y,t.z,t.h,.35+.3*t.u,1,0,0,t.w,t.T,t.b,t.y+t.h,0,0,0,0);}
   const X={...U,uRL:M.id(),uOf:[0,0,0],uOfP:[0,0,0],uWi:[f,f-.5,1],uLod:[42*q,50*q,14*q,40*q]};this.draw([B[12],B[13],B[14]],'glow',X);DEADWOOD.room(i,U,cam);FIRWOOD.draw(B,'glow',X);},
  depth(B,U){const s=init();s.dep.use(U);rows(B);DEADWOOD.depth();}};})();
