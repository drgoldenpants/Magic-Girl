// Part 6, the city: a drawing board on dark ground becomes a town at dusk. Everything is made once, in its place and from the ground up; nothing of the finished film is seen before the thing it belongs to stands there.
//   the plan of the streets is drawn by pens of light | the plots of the plan (CITY.plan) are pulled up as boxes of lines, storey by storey, while points of traffic run through the streets | in each box the real house grows from the
//   ground, its storey lines and window grid with it, then its balconies; trees, lamps and cars rise in the streets | clay | stone and glass in the last light, the sky opens from the rim | the lamps go on, one district after the other
// All times are pictures of the scene (k) and belong to places of the town, not to the eye: C.LG is the same clock for all shaders, C.lg for the plan. From picture 60 on the picture is the film itself.
MK.def.city={out:[-26,2],lamps:.72,odust:.3,far:.3,v:k=>3575+(k<40?k:k<75?k-(k-40)**2*.4/70:68+(k-75)*.6)/* the finished streets rush by more slowly than in the film: too many windows flicker past otherwise */,d0:5,d1:900,cell:26,mode:1,high:420,y0:0,
 first:/^(cgnd1|cslope0|csea1)$/,late:/^(chouf|cstr_cloth|cbird|ccat|life|gcrowd)$/,line:()=>9,sim:()=>9,in:[-60,60]};
// no readable writing here: the screen on the low roof shows neither its picture nor its lettering, only a soft field of evening colours that drifts a little
{const f=BBOARD.init;BBOARD.init=function(){f.call(this);if(!this.p)return;const P=this.p;this.p=new Prog('cbillb',P.mfs.replace('bbPic(u*1024.,mod(uT,10.))','mkSoft(u,uT)').replace('void main()',`vec3 mkSoft(vec2 u,float t){float a=.5+.5*sin(u.x*2.1+u.y*1.3+t*.35),b=smoothstep(-.15,1.05,u.y+.10*sin(u.x*2.6-t*.28));vec2 q=(u-vec2(.56+.05*sin(t*.23),.60))*vec2(1.,1.25);return mix(mix(vec3(.16,.13,.34),vec3(.27,.15,.42),a),vec3(.74,.33,.42),b)+vec3(.30,.20,.13)*exp(-dot(q,q)*7.);}
void main()`),P.mvs);};}
{const C=MK.city||={own:{one:MK.one,scene:MK.scene,two:MK.two,vals:MK.vals}},O=C.own;
C.on=false;C.k=0;
// ---- the clock of the town. l: how far out a place lies (0 under her .. 5.4 at two kilometres)
C.P0=[64,1060];C.lg=(x,z)=>Math.log2(1+Math.hypot(x-C.P0[0],z-C.P0[1])/50);
C.LG=`float cL(vec2 p){return log2(1.+length(p-vec2(${C.P0.map(v=>v.toFixed(1)).join()}))/50.);}
`;
C.box=(q,l)=>[-7+l*2.0+q.seed*5,8+q.h*.045];          // the box of lines: from, how long
C.real=(q,l)=>[4+l*1.4-Math.max(l-3.6,0)*3/* the farthest towers catch up: the hills behind them are clay by then */+q.seed*5,7+q.h*.050];           // the house in it
C.GL=C.LG+`uniform sampler2D uCT;uniform vec4 uCB,uCK;   // the plots: from when, foot, height (0 none, -1 water), turn; uCB the map; uCK: picture, delay, 1 grows out of the ground (2: or climbs up a house), 1 never cut
float cHs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float cNs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cHs(i),cHs(i+vec2(1,0)),f.x),mix(cHs(i+vec2(0,1)),cHs(i+vec2(1,1)),f.x),f.y);}
bool cIn(vec2 p){vec2 q=(p-uCB.xy)*uCB.zw;return q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.;}
vec4 cLot(vec2 p){if(!cIn(p))return vec4(0.);ivec2 n=textureSize(uCT,0);return texelFetch(uCT,clamp(ivec2((p-uCB.xy)*uCB.zw*vec2(n)),ivec2(0),n-1),0);}
// the same high up, for what hangs from a house a little way out of its plot (plants, awnings, lamps): or over the roof of a lower neighbour: it belongs to the house next to it
vec4 cLotH(vec3 w){vec4 l=cLot(w.xz);if(l.z<=0.?w.y>max(l.y,0.)+7.:w.y>l.y+l.z+3.){float m=max(l.z,0.);for(int i=0;i<16;i++){float a=float(i)*.7854;vec4 q=cLot(w.xz+vec2(cos(a),sin(a))*(i<8?3.5:7.));if(q.z>m&&w.y<q.y+q.z+5.){m=q.z;l=q;}}}return l;}
float cObj(vec2 p){return 12.+cL(p)*1.3+cNs(p*.05)*6.;}   // what stands in the streets
// how many pictures ago this place was made (less than 0: not yet). A house: storey by storey
float cAge(vec3 w){if(uCK.w>.5)return 99.;vec4 l=cLotH(w);if(l.z<=0.)return uCK.x-uCK.y-cObj(w.xz)-clamp((w.y-l.y)*.10,0.,12.);
 float h=floor(max(w.y-l.y,0.)/3.25)*3.25;return uCK.x-uCK.y-l.x-(7.+l.z*.050)*clamp(h/l.z,0.,1.35);}
`;
C.VSX=(vs)=>vs.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void mkVM()')+'\n'+MK.GL+C.GL+`out vec3 mkQ;flat out float mkI;
vec4 mkClip(vec3 w){vec3 v=transpose(mat3(uMkW))*(w-uMkW[3].xyz);return vec4(v.xy/uMkM.xy,uMkZ.x*v.z+uMkZ.y,-v.z);}
void main(){mkVM();vec4 c=gl_Position;vec3 w=(uMkW*vec4(c.xy*uMkM.xy,-c.w,1.)).xyz;mkQ=w;mkI=0.;if(c.w<-1e3||abs(c.w)>1e7)return;
 if(uCK.z>.5){float a=uCK.x-uCK.y-cObj(w.xz);vec4 l=cLotH(w);bool up=uCK.z>1.5&&l.z>0.&&w.y>l.y+15.;if(up)a=min(a,uCK.x-l.x-(7.+l.z*.050)*clamp((w.y-l.y)/l.z,0.,1.)-4.);/* what climbs up a house comes storey by storey, after its wall */float q=up?1.:clamp(a/8.,0.,1.),s=1.-pow(1.-q,3.)*cos(q*5.5);/* up, a little too far, and settles */mkI=a;if(a<=0.){gl_Position=vec4(3.,3.,3.,1.);return;}if(q<1.){float g=cLot(w.xz).y;w.y=g+(w.y-g)*s;gl_Position=mkClip(w);mkQ=w;}}}`;
C.FSG=`layout(location=0)out vec4 mkO;in vec3 mkQ;flat in float mkI;`+MK.GL+C.GL+`uniform vec4 uMkV;void main(){if(uCK.z<.5&&cAge(mkQ)<0.)discard;mkMain();float d=1./gl_FragCoord.w;vec3 p=vec3((gl_FragCoord.xy*uMkV.zw*2.-1.)*uMkM.xy*d,-d);vec3 n=cross(dFdx(p),dFdy(p));float l=length(n);n=l>0.?n/l:vec3(0.,0.,1.);if(dot(n,p)>0.)n=-n;
 n.xy/=1.+max(n.z,-.98);mkO=vec4(clamp(n.xy,-7.,7.),8.+(uCK.z>.5?1.:0.),d);}`;
C.SEE=`bool cHid(float d,float e){vec2 u=gl_FragCoord.xy*uMkV.zw;ivec2 n=textureSize(uMkG,0),c=ivec2(u*vec2(n));float g=0.;for(int i=0;i<9;i++){float q=texelFetch(uMkG,clamp(c+ivec2(i%3-1,i/3-1),ivec2(0),n-1),0).w;g=max(g,q<=0.?1e6:q);}return d>g+e+d*.012;}
`;
C.FSW=`layout(location=0)out vec4 mkO;in vec3 mkQ;flat in float mkI;`+MK.GL+C.GL+`uniform sampler2D uMkG;uniform vec4 uMkV,uMkC;uniform float uMkL;`+C.SEE+`void main(){float a=uCK.z>.5?mkI:cAge(mkQ);if(a<0.||a>20.)discard;float d=1./gl_FragCoord.w;if(cHid(d,uMkL))discard;
 mkO=vec4(uMkC.rgb*mix(1.,.12,clamp(log2(d/60.)*.26,0.,1.))*(1.+1.2*exp(-a*a*.12)),1.)*uMkC.a*(uCK.z>.5?.34*exp2(-d/160.):.55)*smoothstep(0.,1.5,a)*(1.-smoothstep(5.,12.,a));}`;
// ---- twins of the town: with its own clock. Its big nets (houses, ground) are not drawn: they get lines of their own
C.bare=/^(chou1|chouf|cgnd1|cslope0|csea1|chole|carena)$/;C.grow=/^(cstr[0-3]|ctree|cgard2?|cfleet|charb1|cfount|cwheel)$/;C.lag={chouf:4,chouv:7,cstr_cloth:9,cbillb:8,ccat:12,life:24,cbird:24,fire2:24,cfleet:6,cstr2:3};
MK.two=(P,k)=>{if(!C.on||MK.HERS.test(P.name))return O.two(P,k);if(k==='p'||k==='w'&&C.bare.test(P.name))return null;const T=P.mkc||(P.mkc={});if(T[k]!==undefined)return T[k];const s=[MK.VSX,MK.FSG,MK.FSW,P.mk];MK.VSX=C.VSX;MK.FSG=C.FSG;MK.FSW=C.FSW;P.mk=null;let q=null;try{q=O.two(P,k);}finally{[MK.VSX,MK.FSG,MK.FSW,P.mk]=s;}
 if(q&&q.u.uCT&&q.u.uCT.unit!=null){q.u.uCT.unit=26;gl.useProgram(q.p);gl.uniform1i(q.u.uCT.l,26);}return T[k]=q;};
MK.vals=(q,P,her,...r)=>{O.vals(q,P,her,...r);if(C.on&&!her)for(const n of['uCT','uCB','uCK'])MK.set0.call(q,n,n==='uCT'?C.T.lot:n==='uCB'?C.T.box:[C.k,C.lag[P.name]||0,C.grow.test(P.name)?P.name==='ctree'?2:1:0,MK.S.first.test(P.name)?1:0]);};
// ---- the plan of the town, once: a map of the plots, a box for each, the lines of the streets
C.make=()=>{if(C.T)return C.T;const P=CITY.plan(),{X0,X1,Z0,Z1}=CITY,w=(X1-X0)/2|0,h=(Z1-Z0)/2|0,D=new Float32Array(w*h*4),far=new Float32Array(w*h).fill(9e9),T=C.T={box:[X0,Z0,1/(X1-X0),1/(Z1-Z0)]},ins=[];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=X0+i*2+1,z=Z0+j*2+1,o=(j*w+i)*4,wet=CITY.d(x,z)<0;D[o]=10+C.lg(x,z)*1.5;D[o+1]=wet?0:CITY.H(x,z);D[o+2]=wet?-1:0;}
 for(const q of P.lots){const l=C.lg(q.x,q.z),[b0,bn]=C.box(q,l),[r0]=C.real(q,l),c=Math.cos(q.rot),s=Math.sin(q.rot),R=Math.hypot(q.w,q.d)/2+5;ins.push(q.x,q.y,q.z,q.rot,q.w,q.h,q.d,q.seed,b0,bn,r0,l);
  for(let j=Math.max(0,(q.z-R-Z0)/2|0);j<=Math.min(h-1,(q.z+R-Z0)/2|0);j++)for(let i=Math.max(0,(q.x-R-X0)/2|0);i<=Math.min(w-1,(q.x+R-X0)/2|0);i++){const x=X0+i*2+1-q.x,z=Z0+j*2+1-q.z,a=Math.max(Math.abs(c*x-s*z)-q.w/2,Math.abs(s*x+c*z)-q.d/2),o=j*w+i;if(a<3.4&&a<far[o]){far[o]=a;D.set([r0,q.y,q.h,q.rot],o*4);}}}
 T.lot=tex2D(w,h,gl.RGBA32F,{nearest:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.FLOAT,D);T.n=P.lots.length;
 const vao=(L,n,div)=>{const v=gl.createVertexArray(),b=gl.createBuffer(),st=n.reduce((a,x)=>a+x,0);gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L),div?gl.STATIC_DRAW:gl.DYNAMIC_DRAW);let o=0;n.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,st*4,o*4);if(div)gl.vertexAttribDivisor(i,1);o+=s;});gl.bindVertexArray(null);return{v,b,n:L.length/st};};
 T.lots=vao(ins,[4,4,4],1);
 // the streets: each is drawn from the point nearest to her outwards, both kerbs and a broken line in the middle
 const L=[],put=(a,b,ta,tb,kind)=>L.push(...a,ta,kind,...b,tb,kind);T.roads=[];for(const r of P.roads){let n=0,m=9e9;r.p.forEach((p,i)=>{const l=Math.hypot(p.x-C.P0[0],p.z-C.P0[1]);if(l<m){m=l;n=i;}});const t0=-29+Math.log2(1+m/50)*2.2,sp=r.kind==='canyon'||r.kind==='straight'?34:58,when=p=>t0+Math.abs(p.s-r.p[n].s)/sp,at=(p,o)=>{const x=p.x-p.tz*o,z=p.z+p.tx*o;return[x,Math.max(CITY.H(x,z),0)+.35,z];};T.roads.push({r,when});
  for(let i=0;i+1<r.p.length;i++){const a=r.p[i],b=r.p[i+1],ta=when(a),tb=when(b);for(const o of[-r.w,r.w])put(at(a,o),at(b,o),ta,tb,0);if(i%3===0)put(at(a,0),at(b,0),ta+2,tb+2,1);}}
 T.road=vao(L,[3,2]);T.cars=vao([0,0,0,0,0],[3,2]);
 // the points of the traffic: a place on a street, a lane, a pace
 T.car=[];const R=rng(4711);for(const q of T.roads){const n=Math.round(q.r.len/26);for(let i=0;i<n;i++){const d=R()<.5?-1:1;T.car.push({q,s:R()*q.r.len,d,v:(1.5+R()*1.3)*(q.r.kind==='street'?.8:1)});}}
 return T;};
C.traffic=k=>{const T=C.T,L=[];for(const c of T.car){const{r,when}=c.q,l=r.len,s=((c.s+c.d*c.v*k)%l+l)%l,pt=u=>{u=clamp(u,0,l);const i=Math.min(r.p.length-2,Math.floor(u/l*(r.p.length-1))),a=r.p[i],b=r.p[i+1],t=clamp((u-a.s)/((b.s-a.s)||1),0,1),o=c.d*r.w*.42,x=mix(a.x,b.x,t)-a.tz*o,z=mix(a.z,b.z,t)+a.tx*o;return{p:[x,Math.max(mix(a.y,b.y,t),0)+1,z],t:when(a)};};
  const a=pt(s),age=k-a.t-6;if(age<=0)continue;const b=pt(s-c.d*7),f=Math.min(1,age/5)*sstep(0,30,s)*sstep(l,l-30,s);if(f<=0)continue;L.push(...a.p,f,c.d,...b.p,0,c.d);}
 gl.bindBuffer(gl.ARRAY_BUFFER,T.cars.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L.length?L:[0,0,0,0,0]),gl.DYNAMIC_DRAW);T.cars.n=L.length/5;};
// ---- the boxes: their walls hide what lies behind them (form), their edges and storeys are lines. The house inside pushes the foot of its box up
C.VB=`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec4 iA;layout(location=1)in vec4 iB;layout(location=2)in vec4 iC;uniform mat4 uMkW;uniform vec4 uMkM,uMkZ;uniform float uK,uLine;out vec3 vP,vN;out float vA,vE;flat out float vD;
vec4 mkClip(vec3 w){vec3 v=transpose(mat3(uMkW))*(w-uMkW[3].xyz);return vec4(v.xy/uMkM.xy,uMkZ.x*v.z+uMkZ.y,-v.z);}
void main(){gl_Position=vec4(3.,3.,3.,1.);vP=vN=vec3(0.);vA=vE=vD=0.;float q=clamp((uK-iC.x)/iC.y,0.,1.),h=iB.y;q=1.-(1.-q)*(1.-q);if(q<=0.)return;float top=floor(q*h/3.25+.001)*3.25;if(q>=1.)top=h;float lo=clamp((uK-iC.z)/(7.+h*.050),0.,1.);lo=lo>=1.?h:floor(lo*h/3.25)*3.25;if(top<=lo+.2)return;
 vec2 e;float y,D=length(iA.xz-uMkW[3].xz),st=D<350.?1.:D<800.?3.:6.;vD=D;int i=gl_VertexID;
 if(uLine<.5){int f=i/6,c=i%6;vec2 g=c==0||c==3?vec2(-1.,0.):c==1?vec2(1.,0.):c==2||c==4?vec2(1.,1.):vec2(-1.,1.);if(f<4){vec2 n=f==0?vec2(0.,1.):f==1?vec2(1.,0.):f==2?vec2(0.,-1.):vec2(-1.,0.);e=n+vec2(n.y,-n.x)*g.x;y=mix(lo,top,g.y);vN=vec3(n.x,0.,n.y);}else{e=vec2(g.x,g.y*2.-1.);y=top;vN=vec3(0.,1.,0.);}}
 else if(i<40){int c=i/2,s=c/5,m=c%5;/* corners and four posts a side */if(m>0&&D>420.)return;float t=float(m)/5.*2.-1.;e=s==0?vec2(t,1.):s==1?vec2(1.,-t):s==2?vec2(-t,-1.):vec2(-1.,t);y=i%2==0?lo:top;vE=m==0?1.:.34;}
 else{i-=40;int r=i/8,c=(i%8)/2,b=i%2;float f=float(r)*3.25*st;y=r==0?top:lo+f;if(r>0&&y>=top-.1)return;int s=(c+b)%4;e=s==0?vec2(-1.,1.):s==1?vec2(1.,1.):s==2?vec2(1.,-1.):vec2(-1.,-1.);vE=r==0?1.5:.42;}
 vec2 p=e*iB.xz*.5;float c=cos(iA.w),s=sin(iA.w);vec3 w=vec3(c*p.x+s*p.y,y,-s*p.x+c*p.y)+iA.xyz;vN=vec3(c*vN.x+s*vN.z,vN.y,-s*vN.x+c*vN.z);vP=w;vA=uK-iC.x;gl_Position=mkClip(w);}`;
C.FB=`in vec3 vP,vN;in float vA,vE;flat in float vD;uniform mat4 uMkW;layout(location=0)out vec4 o;void main(){vec3 n=transpose(mat3(uMkW))*normalize(vN);n.xy/=1.+max(n.z,-.98);o=vec4(clamp(n.xy,-7.,7.),1.,1./gl_FragCoord.w);}`;
C.FL=`in vec3 vP,vN;in float vA,vE;flat in float vD;uniform sampler2D uMkG;uniform vec4 uMkV,uTone;layout(location=0)out vec4 o;`+C.SEE+`void main(){float d=1./gl_FragCoord.w;if(cHid(d,.4))discard;float k=vE*mix(1.,.10,clamp(log2(d/90.)*.24,0.,1.))*smoothstep(0.,2.,vA)*uTone.a;o=vec4(uTone.rgb*k*(1.+1.3*exp(-vA*.35)),k);}`;
C.VR=`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec3 aP;layout(location=1)in vec2 aT;uniform mat4 uMkW;uniform vec4 uMkM,uMkZ;out vec2 vT;void main(){vT=aT;vec3 v=transpose(mat3(uMkW))*(aP-uMkW[3].xyz);gl_Position=vec4(v.xy/uMkM.xy,uMkZ.x*v.z+uMkZ.y,-v.z);gl_PointSize=clamp(900./max(-v.z,1.),1.5,9.)*(aT.x>0.?1.:0.)+.01;}`;
C.FR=`in vec2 vT;uniform sampler2D uMkG;uniform vec4 uMkV,uTone;uniform float uK,uCar;layout(location=0)out vec4 o;`+C.SEE+`void main(){float d=1./gl_FragCoord.w;if(uCar>.5){if(vT.x<=0.||cHid(d,1.5))discard;float k=vT.x*vT.x*uTone.a;if(uCar>1.5){vec2 q=gl_PointCoord*2.-1.;k*=max(1.-dot(q,q),0.)*1.4;}k*=mix(1.,.30,clamp(log2(d/120.)*.25,0.,1.));o=vec4((vT.y>0.?vec3(1.,.62,.28):vec3(.62,.86,1.))*2.6*k,k);return;}
 float a=uK-vT.x;if(a<0.||cHid(d,1.5))discard;float k=(vT.y>.5?.40:.85)*mix(1.,.16,clamp(log2(d/90.)*.24,0.,1.))*uTone.a;o=vec4(uTone.rgb*k*(1.+3.*exp(-a*.55)),k);}`;
// ---- the picture
C.FS=MK.GL+MK.UNP+MK.SOFT+C.GL+`in vec2 uv;out vec4 o;uniform sampler2D uD,uB,uA,uW0,uW1,uC,uF,uZ,uHT,uHA,uPv;uniform vec4 uP;uniform vec3 uL;
float gd(float u,float c,float px){float f=abs(fract(u/c-.5)-.5)*c;return (1.-smoothstep(.30*px,1.05*px,f))*clamp(c/px*.20-.5,0.,1.);}
float near(vec2 u,float d){float m=9e9;for(int i=0;i<9;i++)m=min(m,abs(texture(uZ,u+vec2(i%3-1,i/3-1)*uP.zw).z-d));return m;}
bool airy(vec3 w){vec4 l=cLotH(w);return l.z<=0.&&cIn(w.xz)&&w.y>max(l.y,0.)+30.||!cIn(w.xz)&&w.y>150.;}/* balloons, birds: they come with the sky */
vec3 wall(vec3 b,vec3 n,vec3 N,vec2 A){return b*(vec3(1.18,.92,.80)*max(dot(n,uL),0.)*A.y*1.15+mix(vec3(.18,.20,.28),vec3(.42,.52,.72),.5+.5*N.y)*A.x+.02)*mix(.45,1.,A.x);}
void main(){float K=uCK.x;vec4 g=texture(uD,uv),b=texture(uB,uv);vec3 v=vec3((uv*2.-1.)*uP.xy,-1.),r=normalize(mat3(uMkW)*v),E=uMkW[3].xyz;float zf=texture(uZ,uv).z,d=g.w;bool open=zf<=0.||zf>8500.;
 vec3 bg=mix(vec3(.022,.044,.100),vec3(.007,.013,.036),smoothstep(-.25,.7,r.y));{vec2 q=(uv-vec2(.47,.46))*vec2(1.5,1.);bg+=vec3(.012,.028,.066)*exp(-dot(q,q)*5.);}vec3 c=bg,co=texture(uC,uv).rgb,fi=texture(uF,uv).rgb;float fin=0.,soa=0.,hole=0.;
 // the same place in its first, unlit state: stone and glass without a lamp
 float l=dot(co,vec3(.30,.59,.11)),wm=clamp((co.r-co.b)*1.6,0.,1.),lu=2.6*pow(l,1.22)/(1.+l*mix(1.2,3.6,wm));vec3 un=lu*mix(vec3(.60,.76,1.10),clamp(co/max(l,.02),0.,2.2),mix(.62,.30,wm));
 if(d>0.){vec3 w=E+mat3(uMkW)*v*d,n=unp(g.xy),N=mat3(uMkW)*n;vec2 ao=texture(uA,uv).xy;float px=d*2.*uP.y*uP.w,L=cL(w.xz),fc=max(dot(n,normalize(-v)),.12);vec4 lt=cLotH(w);float same=near(uv,d)<d*.05+.5?1.:smoothstep(24.,33.,K);bool thing=g.z>8.5,house=lt.z>0.&&!thing&&w.y>lt.y+1.5,wet=lt.z<-.5||!cIn(w.xz)&&w.y<1.5;
  float ns=cNs(w.xz*.021)*3.,hs=cHs(floor(w.xz/2.)),age=house?K-lt.x-(7.+lt.z*.050)*clamp(floor((w.y-lt.y)/3.25)*3.25/lt.z,0.,1.35):K-(7.+L*2.+ns);
  // net: dark walls with their storeys and windows; on the ground a survey grid
  vec3 net=bg*.8+vec3(.012,.034,.074)*(.25+.75*fc);float ln=0.;
  if(house&&abs(N.y)<.5){float c0=cos(lt.w),s0=sin(lt.w);vec2 q=vec2(c0*w.x-s0*w.z,s0*w.x+c0*w.z),m=abs(vec2(c0*N.x-s0*N.z,s0*N.x+c0*N.z));ln=max(gd(w.y-lt.y,3.25,px),gd(m.x>m.y?q.y:q.x,2.7,px/fc))*smoothstep(-1.,2.,age)*(1.+2.*exp(-max(age,0.)*.5));}
  else if(!house&&!thing){float G=smoothstep(0.,5.,K+30.-L*3.2),f=max(gd(w.x,20.,px/max(r.y<0.?-r.y:.1,.06)),gd(w.z,20.,px/max(r.y<0.?-r.y:.1,.06)));if(abs(N.y)<.97)f=max(f*.5,gd(w.y,8.,px/max(sqrt(1.-N.y*N.y),.1))*.8);ln=f*.30*G;}
  float gone=smoothstep(9.,20.,age);net+=vec3(.17,.50,.95)*ln*.55;c=net;
  float pv=!house&&cIn(w.xz)?texture(uPv,(w.xz-uCB.xy)*uCB.zw).r:0.;vec3 cl=wet?mix(vec3(.035,.055,.105),vec3(.10,.12,.24),smoothstep(14.,30.,K))+vec3(.05,.07,.11)*(1.-fc):wall(house?mix(vec3(.50,.51,.54),vec3(.60,.58,.56),cHs(vec2(lt.x*7.1,lt.z))):thing?vec3(.52,.55,.55):mix(vec3(.36,.38,.41),vec3(.20,.21,.24),pv),n,N,ao);cl+=vec3(.17,.50,.95)*ln*.22*(1.-gone);
  soa=smoothstep(2.,9.,age);c=mix(c,cl,smoothstep(house?2.:0.,house?9.:9.,age));
  float ma=smoothstep(0.,10.,K-(wet?16.+L*1.4:23.+L*1.7+ns))*same;vec3 st=mix(un,cl*(.55+.9*un/max(dot(un,vec3(.33)),.03)*.5),.16);c=mix(c,wet?un:st,ma);
  // the lamps: one district after the other, each window at its own moment
  vec2 D0=floor((w.xz+vec2(cNs(w.xz*.012),cNs(w.zx*.012+7.))*50.)/95.);fin=smoothstep(0.,9.,K-(29.+L*1.6+cHs(D0+3.)*10.+(cHs(floor(vec2(dot(w.xz,vec2(.7,.71)),w.y)/3.2))-.5)*2.6));fin*=same;}
 else if(open||airy(E+mat3(uMkW)*v*zf)){float s=smoothstep(0.,18.,K-(12.+clamp(r.y,-.05,.5)*24.+cNs(r.xz*6.+r.y*4.)*5.));c=mix(bg,mix(un*1.2,co,smoothstep(22.,44.,K)),s);fin=smoothstep(40.,56.,K);}
 else{hole=smoothstep(12.,20.,K)*(1.-smoothstep(32.,44.,K));c=mix(bg,un,smoothstep(26.,40.,K));fin=smoothstep(38.,54.,K);}/* what has no wall of its own: strings of light, glass */
 if(b.w>0.&&(d<=0.||b.w<d*.998)){vec3 n=unp(b.xy);float f=max(dot(n,normalize(-v)),0.);vec3 N=mat3(uMkW)*n;c=mix(c,bg*.7+vec3(.014,.040,.088)*(.2+.8*f)+vec3(.012,.026,.050)*max(N.y,0.),.90);fin=0.;}
 fin=max(fin,smoothstep(55.,60.,K));float ha=texture(uHA,uv).a,off=1.-smoothstep(26.,44.,K);
 bool cov=b.w>0.&&(d<=0.||b.w<d*.998);/* a box stands before it */c+=soft((texture(uW0,uv).rgb*(cov?0.:.8)+texture(uW1,uv).rgb)*1.15)*(1.-fin)*(1.-ha);c=mix(c,fi,fin);c=mix(c,texture(uHT,uv).rgb,ha*(1.-fin));o=vec4(c,(hole>0.?-hole:soa*(1.-smoothstep(31.,45.,K)))*(1.-fin)*(1.-ha));}`;
// clay has no grain: the finest steps of far walls are laid smooth (weight in alpha)
C.FT=`in vec2 uv;out vec4 o;uniform sampler2D uA;void main(){ivec2 n=textureSize(uA,0),c=ivec2(uv*vec2(n));vec4 a=texelFetch(uA,c,0);vec3 s=vec3(0.);float w=0.;for(int i=0;i<9;i++){ivec2 e=ivec2(i%3-1,i/3-1);vec4 q=texelFetch(uA,clamp(c+e,ivec2(0),n-1),0);float g=(e.x==0?2.:1.)*(e.y==0?2.:1.)*(q.a<0.?0.:.02+q.a);s+=q.rgb*g;w+=g;}/* less than 0: a fine hole in it, filled from around */o=vec4(mix(a.rgb,s/max(w,1e-4),a.a<0.?-a.a*clamp(w*.25,0.,1.):a.a*.85),9.);}`;
C.lines=()=>{const T=C.T,F=MK.cam,k=C.k,G=MK.G2,R=MK.W1,cam={uMkW:F.w,uMkM:[1/F.Fx,1/F.F,0,0],uMkZ:F.z,uK:k},q=C.pr||={b:new Prog('mkcbox',C.FB,C.VB),l:new Prog('mkcline',C.FL,C.VB),r:new Prog('mkcroad',C.FR,C.VR),d:new Prog('mkcnear','in vec2 uv;out vec4 o;uniform sampler2D uA,uB;void main(){vec4 a=texture(uA,uv),b=texture(uB,uv);o=b.w>0.&&(a.w<=0.||b.w<a.w)?b:a;}'),s:new Prog('mkcity',C.FS),t:new Prog('mkcsoft',C.FT)},g=gl,own=MK.own;
 G.bind([0,0,0,0]);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LEQUAL);if(k<34){q.b.use({...cam,uLine:0});g.bindVertexArray(T.lots.v);own.drawArraysInstanced.call(g,g.TRIANGLES,0,30,T.n);}g.disable(g.DEPTH_TEST);MK.DD.bind();fsq(q.d,{uA:MK.D0.tex[0],uB:G.tex[0]});
 R.bind([0,0,0,0]);const v={...cam,uMkG:MK.DD.tex[0],uMkV:[0,0,1/R.w,1/R.h]},out=1-sstep(20,40,k);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
 if(k<34){q.l.use({...v,uLine:1,uTone:[.22,.60,1.,.62]});g.bindVertexArray(T.lots.v);own.drawArraysInstanced.call(g,g.LINES,0,40+8*58,T.n);}
 if(out>0){q.r.use({...v,uCar:0,uTone:[.26,.64,1.,.9*out]});g.bindVertexArray(T.road.v);own.drawArrays.call(g,g.LINES,0,T.road.n);C.traffic(k);if(T.cars.n>1){q.r.use({...v,uCar:1,uTone:[1,1,1,out]});g.bindVertexArray(T.cars.v);own.drawArrays.call(g,g.LINES,0,T.cars.n);q.r.use({...v,uCar:2,uTone:[1,1,1,out]});own.drawArrays.call(g,g.POINTS,0,T.cars.n);}}
 g.bindVertexArray(null);g.disable(g.BLEND);R.resolve();return q;};
MK.scene=out=>{if(!C.on)return O.scene(out);MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);const P=MK.pr,uP=MK.uP,F=MK.cam,L=M.dir(M.invRigid([...F.w]),V.norm([-.72,.55,.30]));MK.AO.bind();fsq(P.a,{uD:MK.D0.tex[0],uP,uL:L});MK.AB.bind();fsq(P.b,{uD:MK.D0.tex[0],uA:MK.AO.tex[0],uP});
 const q=C.lines();gl.disable(gl.DEPTH_TEST);MK.OUT.bind();fsq(q.s,{...MK.R,uCT:C.T.lot,uCB:C.T.box,uCK:[C.k,0,0,0],uD:MK.D0.tex[0],uB:MK.G2.tex[0],uA:MK.AB.tex[0],uW0:MK.W0.tex[0],uW1:MK.W1.tex[0],uC:MK.CO.tex[0],uF:MK.FI.tex[0],uZ:MK.EZ.tex[0],uHT:MK.HT.tex[0],uHA:MK.FC.tex[0],uPv:CITY.pav,uP,uL:L});MK.DD.bind();fsq(q.t,{uA:MK.OUT.tex[0]});MK.put(out,MK.DD.tex[0]);MK.busy--;};
// the town has its own way until it begins to come loose for the race
MK.one=(i,k,out)=>{const S=MK.SC[i],was=C.on;if(S.name!=='city'||k-S.n>(S.out||MK.OUTK)[0])return O.one(i,k,out);if(!CITY.map){/* the first picture of all builds the town */C.on=false;O.one(i,k,out);}MK.busy++;C.make();MK.busy--;C.on=true;C.k=k;try{return O.one(i,k,out);}finally{C.on=was;}};
}
