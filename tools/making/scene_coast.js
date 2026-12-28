// Coast and ships: low over the water along the cliff to the liner. The cliff is a flat net that is pushed up layer on layer as great blocks, which break down into the real rock; the ships stand there as ribs, are planked
// plate by plate, grow deck by deck, their containers drop into the rows; the sea is a net that begins to swing, with the flow behind her broom as lines and drops; clay, colour, water; sun and clouds come last.
// The rock, the ships and the sea have twins of their own here (CO), with their own order of making; all of it is used only while this scene is drawn, no other scene changes.
MK.def.coast={v:k=>2039+k*.80,d0:2.5,d1:900,cell:16,plane:0,grid:.25,skip:/^(osea|rkz|bird|rainthings)$/,skyd:.5,clay:[.62,.60,.57],lamp:[.55,.75,.35],y0:0,
 line:k=>mix(-.12,1.5,clamp((k+18)/54,0,1)),sim:k=>mix(-.12,1.45,clamp((k+8)/62,0,1)),in:[6,68]};
const CO={on:0,k:0,P:/^(rkb|fleet)$/,wk:new Float32Array(72)};
// ---- what both kinds of twin know. uCo: 1 when the picture is finished and comes loose again (then the radius of the stage counts), time (s), how far the container ship stands out on her way
CO.GL=`uniform vec4 uCo;float coD(vec3 w){float d=max(dot(w-uMkW[3].xyz,-uMkW[2].xyz),.01);return clamp(log(max(d,uMkR.y)/uMkR.y)/log(uMkR.z/uMkR.y),0.,1.1);}
const vec2 cE1=vec2(-.668,-.745),cE2=vec2(.745,-.668);const float LAY=6.,TOP=72.,RIB=4.4,STO=1.45,DK=10.;
float coB(vec3 w){return .03+.40*coD(w)+(mkNo(vec3(w.xz*.05,3.))-.5)*.10;}   // rock: when its place in the net is there
float coH(vec3 w){return .32*clamp(w.y/TOP,0.,1.);}
// ships: when a part has its turn. L: place in the ship, m: what it is made of
float coPl(vec3 L,float x,out vec2 f){vec2 c=vec2(x/7.+.5*mod(floor(L.y/2.4),2.),L.y/2.4);f=fract(c);return .10+.13*mkH(vec3(floor(c),2.))+.13*clamp(L.x/200.+.5,0.,1.);}
float coYt(float y){return .20+.40*clamp((y-DK)/38.,0.,1.);}
`;
CO.VS=(P)=>P.mvs.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void mkVM()')+'\n'+MK.GL+CO.GL+`uniform vec4 uMkP;out vec3 mkQ,mkL,mkP;flat out float mkI,mkM,mkT;out float mkS;
vec4 mkClip(vec3 w){vec3 v=transpose(mat3(uMkW))*(w-uMkW[3].xyz);return vec4(v.xy/uMkM.xy,uMkZ.x*v.z+uMkZ.y,-v.z);}
void main(){mkVM();vec4 c=gl_Position;mkL=aP;mkI=.5;mkM=0.;mkT=0.;mkS=0.;vec3 w=(uMkW*vec4(c.xy*uMkM.xy,-c.w,1.)).xyz,p=w;mkQ=w;mkP=w;if(abs(c.w)>1e7||c==vec4(2.,2.,2.,1.))return;
`+(P.name==='rkb'?`
 float b=coB(w),s=uMkN.y-b;mkS=b;mkM=aA.y;
 // the net is pushed up: layer on layer, each one rises and rests
 float n=max(s-.05,0.)/.32*TOP/LAY,yF=LAY*(floor(n)+smoothstep(.0,.7,fract(n)));
 // great blocks along the joints of the rock, which break into smaller ones and then into the real shape
 float a=s-coH(w)-.10+.10*(mkNo(w*.09)-.5),g=smoothstep(.06,.34,a),q=a<.10?7.:3.5;vec2 j=vec2(dot(w.xz,cE1),dot(w.xz,cE2));vec3 e=(floor(vec3(j,w.y)/vec3(q,q,q*.86))+.5)*vec3(q,q,q*.86);vec3 z=vec3(cE1*e.x+cE2*e.y,e.z).xzy;
 if(w.y>.4&&g<1.)p=mix(w,mix(z,w,g),smoothstep(16.,34.,-(transpose(mat3(uMkW))*(w-uMkW[3].xyz)).z));p.y=min(p.y,max(yF,.05));if(aA.y>1.5)p=w;
 mkP=p;gl_Position=mkClip(p);}`:`
 int m=int(aM.x+.5);mkM=float(m);float b=.14+.32*coD(uM[3].xyz)+(uM[3].x>120.?.05:0.);bool bx=uM[3].x>240.&&uM[3].x<290.&&uM[0].z<-.9;/* the container ship: made in the open, then she sails behind the liner, where the film has her */if(bx){b=.12;mkI=1.;}float s=uMkN.y-b;mkS=b;vec3 l=aP;bool own=m==12||m==13||m==16||m==19;
 if(m==7){/* the containers: bay by bay they fall into their places; all corners of a bay as one, or its boxes would be torn */float k=floor(aP.x<-55.?(aP.x+97.6)/7.34:aP.x<45.?(aP.x+47.)/7.34+20.:(aP.x-50.)/7.34+40.);mkT=.20+.12*clamp(aP.x/200.+.5,0.,1.)+.20*mkH(vec3(k,1.,5.));float q=(s-mkT+.13)/.13;if(q<0.){gl_Position=vec4(3.,3.,3.,1.);return;}q=min(q,1.);l.y+=16.*(1.-q*q);}
 else if(!own&&aP.y>DK){/* deck on deck */float n=clamp((s-.20)/.40,0.,1.05)*38./STO;l.y=min(l.y,DK+STO*(floor(n)+smoothstep(0.,.8,fract(n))));}
 if(!own){p=w+mat3(uM)*(l-aP);if(bx)p-=(uM[0].xyz*165.+vec3(70.,0.,0.))*uCo.z;mkP=p;gl_Position=mkClip(p);}}`);
CO.RAD=n=>n==='rkb'?`float coR(){if(uCo.x>.5)return mkRad(mkQ,.5);return mkS+coH(mkQ)+(mkNo(mkQ*.35)-.5)*.015;}
bool coCut(){return mkM>1.5||uMkN.x-mkS<0.;}`:`float cX;float coR(){if(uCo.x>.5)return mkRad(mkQ,.5);vec2 f;return mkS+.02+(mkI>.75?.34:0.)+(mkM==1.?coPl(mkL,cX,f):mkM==7.?mkT:mkL.y<DK?.24:coYt(mkL.y));}
bool coCut(){vec3 e=abs(cross(dFdx(mkL),dFdy(mkL)));cX=e.x>1.2*e.z&&e.x>.8*e.y?mkL.z+3.5:mkL.x;if(uCo.x>.5)return false;float s=uMkN.y-mkS,l=uMkN.x-mkS-.16*clamp(mkL.x/200.+.5,0.,1.);if(l<0.)return true;
 if(mkM==1.){vec2 f;float t=coPl(mkL,cX,f),q=smoothstep(0.,.09,s-t);vec2 e=abs(f-.5);if(max(e.x,e.y)<.5*q+.001&&q>0.)return false;float r=fract(cX/RIB),y=fract(mkL.y/3.2);return !(r<.13||y<.07);}
 return mkM!=7.&&s<(mkM==12.||mkM==13.||mkM==16.||mkM==19.?.55:mkL.y<DK?.20:coYt(mkL.y)-.03);}`;
CO.IN=`in vec3 mkQ,mkL,mkP;flat in float mkI,mkM,mkT;in float mkS;layout(location=0)out vec4 mkO;`;
CO.FS={g:n=>CO.IN+MK.GL+CO.GL+CO.RAD(n)+`uniform vec4 uMkV;void main(){if(coCut())discard;float r=coR(),d=1./gl_FragCoord.w;vec3 p=vec3((gl_FragCoord.xy*uMkV.zw*2.-1.)*uMkM.xy*d,-d),n=cross(dFdx(p),dFdy(p));float l=length(n);n=l>0.?n/l:vec3(0.,0.,1.);if(dot(n,p)>0.)n=-n;n.xy/=1.+max(n.z,-.98);mkO=vec4(clamp(n.xy,-7.,7.),r+8.,d);}`,
 // lines: w the edges of the net, r cuts through the shape: heights of the rock, ribs and decks of the ships
 l:(n,cut)=>CO.IN+MK.GL+CO.GL+CO.RAD(n)+`uniform sampler2D uMkG;uniform vec4 uMkV,uMkC;uniform float uMkL;float ln(float v,float w){float e=max(fwidth(v),1e-5),f=abs(fract(v-.5)-.5)/e;return (1.-smoothstep(w,w+1.1,f))*smoothstep(.45,.16,e);}
void main(){if(coCut())discard;float r=coR(),A=uMkR.x-r,AL=uMkN.x-mkS;if(A>.42||AL<0.)discard;float d=1./gl_FragCoord.w;ivec2 n=textureSize(uMkG,0),c=ivec2(gl_FragCoord.xy*uMkV.zw*vec2(n));float g=0.;for(int i=0;i<9;i++){float q=abs(texelFetch(uMkG,clamp(c+ivec2(i%3-1,i/3-1),ivec2(0),n-1),0).w);g=max(g,q<=0.?1e6:q);}if(d>g+uMkL+d*.006)discard;
 float k=1.,on=smoothstep(0.,.03,AL)*(1.-smoothstep(.12,.36,A)),hot=2.2*exp(-AL*AL*900.),s=coD(mkQ);`+(cut?(n==='rkb'?`vec3 G=cross(dFdx(mkP),dFdy(mkP));G/=max(length(G),1e-12);/* a cut is a line only where the surface crosses it: along a face that lies in it, it would fill the whole face */
#define CUT(v,a,w) (ln(v,w)*smoothstep(.15,.40,length((a)-G*dot(a,G))))
 vec2 j=vec2(dot(mkP.xz,cE1),dot(mkP.xz,cE2));vec3 a1=vec3(cE1.x,0.,cE1.y),a2=vec3(cE2.x,0.,cE2.y),a3=normalize(a1+a2+vec3(0.,1.163,0.));float z=clamp(log2(max(d,1.)/45.),-1.,3.),zf=fract(z);k=0.;for(int i=0;i<2;i++){float q=3.5*exp2(floor(z)+float(i)),y=mkP.y/(q*.86);k+=(i==0?1.-zf:zf)*max(max(CUT(y,vec3(0.,1.,0.),.4),max(CUT(j.x/q,a1,.4),CUT(j.y/q,a2,.4))),.40*CUT((j.x+j.y)/q+y,a3,.3));}`:`if(mkM==1.){k=max(ln(cX/RIB,.4),.6*ln(mkL.y/3.2,.3));/* the edge of each plate glows while it grows into its place */vec2 f;float t=uMkN.y-mkS-coPl(mkL,cX,f),q=.5*smoothstep(0.,.09,t);vec2 e=abs(f-.5);float E=max(e.x,e.y);k=max(k,1.7*smoothstep(q-.16,q-.03,E)*step(E,q+.01)*step(0.,t)*exp(-max(t-.05,0.)*14.));}else k=mkM==7.?max(ln(mkL.y/1.3,.3),ln(mkL.x/6.9,.3)):max(ln(mkL.y/STO,.4),.5*ln(cX/RIB,.3));`):'')+`mkO=vec4(uMkC.rgb*mix(1.15,.5,s)*(1.+hot*(1.-.7*s))*k,1.)*uMkC.a*on;}`};
CO.make=(P,k)=>{const T=P.mkCo||(P.mkCo={});if(T[k]!==undefined)return T[k];MK.busy++;let q=null;try{q=new Prog('coast '+k+' '+P.name,k==='g'?CO.FS.g(P.name):CO.FS.l(P.name,k==='r'),CO.VS(P));for(const n in q.u)if(q.u[n].unit!=null){q.u[n].unit=P.u[n]&&P.u[n].unit!=null?P.u[n].unit:n==='uMkG'?30:n==='uMkT'?31:29;gl.useProgram(q.p);gl.uniform1i(q.u[n].l,q.u[n].unit);}q.rest=Object.keys(q.u).filter(n=>!n.startsWith('uMk')&&!n.startsWith('uCo')&&P.u[n]);}catch(e){MK.stat['no twin coast '+k+' '+P.name]=String(e.message).slice(0,500);q=null;}finally{MK.busy--;}return T[k]=q;};
{const two=MK.two,vals=MK.vals,twin=MK.twin,net=MK.net;
 // the edges of rock and ships are cuts through their shape, not a net of corners: nothing to gather (the rock alone has millions of corners); only when all comes loose into points the ships need theirs
 MK.net=(g,fn,a,m,n,P,...r)=>CO.on&&CO.P.test(P.name)&&(MK.U<=-8||P.name==='rkb')?{n:0,nt:0,cell:0}:net(g,fn,a,m,n,P,...r);
 MK.two=(P,k)=>{if(!CO.on||!CO.P.test(P.name))return two(P,k);if(k==='p')return MK.U>-8?two(P,k):null;if(k==='w')return null;return CO.make(P,k);};
 MK.vals=(q,P,...a)=>{vals(q,P,...a);if(CO.on)MK.set0.call(q,'uCo',[CO.loose,CO.t,CO.out,0]);};
 MK.twin=(g,fn,a,m,n,inst,P,air)=>{twin(g,fn,a,m,n,inst,P,air);if(!CO.on||air||!CO.P.test(P.name)||MK.herOf(P)||MK.S.skip.test(P.name))return;const E=MK.eye(P);if(!E)return;if(P.name==='fleet')CO.eye=E;if(MK.pass!=='line'||MK.Q>1.6||MK.QL<-.05)return;
  const q=CO.make(P,'r');if(!q)return;MK.busy++;const fb=MK.fb,v=MK.vp,st=[g.BLEND,g.DEPTH_TEST,g.SAMPLE_ALPHA_TO_COVERAGE].map(x=>[x,g.isEnabled(x)]),bs=[g.BLEND_SRC_RGB,g.BLEND_DST_RGB,g.BLEND_SRC_ALPHA,g.BLEND_DST_ALPHA].map(x=>g.getParameter(x)),cm=g.getParameter(g.COLOR_WRITEMASK),at=g.getParameter(g.ACTIVE_TEXTURE);
  MK.W0.bind();g.colorMask(true,true,true,true);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.disable(g.DEPTH_TEST);g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);MK.wear(q,P,P.mv);MK.vals(q,P,false,E,0,MK.W0,inst,'w');MK.set0.call(q,'uMkG',MK.D0.tex[0]);MK.set0.call(q,'uMkC',[.24,.62,1.,P.name==='fleet'?.75:.55]);MK.set0.call(q,'uMkL',.05);MK.own[fn].apply(g,a);
  for(const[x,o]of st)o?g.enable(x):g.disable(x);g.colorMask(...cm);g.blendFuncSeparate(...bs);g.activeTexture(at);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(...v);g.useProgram(P.p);MK.busy--;};}
// ---- the sea: a flat net, one wave after the other is added until it swings; it calms down to the water of the film. uCoW: height of the waves, time, strength of the flow lines
CO.SEA=`uniform vec4 uCoW;float wv(vec2 p,float t,out vec2 g){g=vec2(0.);float h=0.;for(int i=0;i<6;i++){float f=float(i),a=.55+1.9*sin(f*2.3+.4),L=34.*pow(.66,f),k=6.2832/L,on=clamp(uCoW.x*7.-f,0.,1.);vec2 D=vec2(cos(a),sin(a));float A=L*.0150*on*uCoW.w,q=dot(D,p)*k-sqrt(4.9*k)*t*1.6+f*1.7;h+=A*sin(q);g+=A*k*cos(q)*D;}return h;}
float far1(float t){return smoothstep(3.,26.,t)*smoothstep(420.,160.,t);}
float seaT(vec3 E,vec3 r){float t0=r.y<-1e-5?-E.y/r.y:1e6;if(t0<3.||uCoW.x<=0.||uCoW.w<=0.)return t0<5.5e4?t0:0.;vec2 g;float a=2.,b=0.;for(int i=0;i<40;i++){float t=2.*pow(210.,float(i+1)/40.);vec3 p=E+r*t;if(p.y<wv(p.xz,uCoW.y,g)*far1(t)){b=t;break;}a=t;}if(b<=0.)return t0>400.&&t0<5.5e4?t0:0.;for(int i=0;i<8;i++){float t=.5*(a+b);vec3 p=E+r*t;if(p.y<wv(p.xz,uCoW.y,g)*far1(t))b=t;else a=t;}return b;}
float seaR(vec3 w,float d){return .20+.42*clamp(log(max(d,uMkR.y)/uMkR.y)/log(uMkR.z/uMkR.y),0.,1.1)+(mkNo(vec3(w.xz*.22,1.))-.5)*.16;}
`;
CO.init=()=>{if(CO.pd)return;MK.busy++;
 CO.pd=new Prog('coast mkd',MK.GL+CO.SEA+`in vec2 uv;out vec4 o;uniform sampler2D uG0;uniform vec4 uP,uCo;vec2 pk(vec3 n){return clamp(n.xy/(1.+max(n.z,-.98)),-7.,7.);}
// w: the form; between the blocks of the near rock the net gapes by a point here and there: closed from both sides
bool hole(vec4 w,vec4 a,vec4 b){return a.w>0.&&b.w>0.&&a.w<60.&&abs(a.w-b.w)<.1*a.w&&(w.w<=0.||w.w>1.12*max(a.w,b.w));}
void main(){vec4 w=texture(uG0,uv);{vec2 e=1./vec2(textureSize(uG0,0));vec4 a=texture(uG0,uv+vec2(0.,e.y)),b=texture(uG0,uv-vec2(0.,e.y)),c=texture(uG0,uv+vec2(e.x,0.)),d=texture(uG0,uv-vec2(e.x,0.));if(hole(w,a,b))w=a;else if(hole(w,c,d))w=c;}vec3 E=uMkW[3].xyz,r=mat3(uMkW)*vec3((uv*2.-1.)*uP.xy,-1.);float t=seaT(E,r);if(w.w>0.&&(t<=0.||w.w<t+.02)){o=w;return;}if(t<=0.){o=vec4(0.);return;}vec3 p=E+r*t;vec2 g;wv(p.xz,uCoW.y,g);g*=2.2*smoothstep(420.,160.,t);/* the light on the clay shows the waves */o=vec4(pk(transpose(mat3(uMkW))*normalize(vec3(-g.x,1.,-g.y))),(uCo.x>.5?mkRad(p,.5):seaR(p,t))+24.,t);}`);
 // the last step of the stage, with three changes: the net reaches the horizon of an eye that is this low, the sky waits for the rest, the flow behind her is drawn on the water
 const F=(s,a,b)=>{if(!s.includes(a))throw new Error('scene_coast: stage.js has changed near '+a.slice(0,40));return s.replace(a,()=>b);};let f=MK.FSC;
 f=F(f,'R=mix(skyR(r),R,smoothstep(.0,.07,abs(r.y)))','R=mix(skyR(vec3(r.x,0.,r.z)),R,hz)');/* hz: 1 near, 0 at the horizon: there the water has the age and the way of making of the sky above it, so no edge stands between the two */
 f=F(f,'float skyR(vec3 r){return .42',CO.SEA+'uniform vec4 uCo,uWk[18];float skyR(vec3 r){if(uCo.x<.5)return .50+.05*mkNo(r*4.)+.34*clamp(r.y*1.25,0.,1.);return .42');
 // the sky grows light from the horizon upward, without a grey between
 f=F(f,'float k=smoothstep(.12,.34,a);c=mix(c,li*.9,k);c=mix(c,co,smoothstep(.36,.50,a));','float k=smoothstep(.0,.52,a);c=mix(c,co,k);');
 // the way to the water anew for each point, so the lines of the net are not cut into steps
 f=F(f,'bool pic=g.z>20.;','bool pic=g.z>20.;if(pic){float t=seaT(uMkW[3].xyz,mat3(uMkW)*vec3((uv*2.-1.)*uP.xy,-1.));if(t>0.)d=t;}float hz=pic?smoothstep(900.,220.,d):1.;');
 f=F(f,'c=mix(c,co,smoothstep(.38,.50,a));}\n else{','c=mix(c,co,smoothstep(.38,.50,a));if(hz<1.)c=mix(mix(bg,co,smoothstep(.0,.52,a)),c,hz);}\n else{');
 // clay and light of the water from the picture with the open shutter: in the still one the smears of the mirror stand around her as upright stripes
 f=F(f,'float l=dot(co,vec3(.30,.59,.11));','if(pic)co=fi;float l=dot(co,vec3(.30,.59,.11));');
 // the width of its lines is taken from the place, not from the cell (which jumps from ring to ring); where they stand too close they fade
 f=F(f,'float a=A+grain;','float a=A+grain*.3;/* little of it: in the near rock the grain is as large as clouds */');
 f=F(f,'smoothstep(.004,.05,abs(r.y))','smoothstep(.0008,.010,abs(r.y))');
 f=F(f,'float kf=smoothstep(.50,.62,a);',`if(pic&&uCoW.z>0.&&no<.5){vec3 w=uMkW[3].xyz+r*d/max(-v.z,1e-4);float bd=1e9,bs=0.,bl=0.,ba=0.;for(int i=0;i<17;i++){vec2 p0=vec2(uWk[i].x,-uWk[i].y),e=vec2(uWk[i+1].x,-uWk[i+1].y)-p0,q=w.xz-p0;float u=clamp(dot(q,e)/max(dot(e,e),1e-6),0.,1.);vec2 z=q-e*u;float l=dot(z,z);if(l<bd&&uWk[i].w>0.){bd=l;bs=sign(e.x*q.y-e.y*q.x);bl=uWk[0].z-mix(uWk[i].z,uWk[i+1].z,u);ba=uWk[i].z;}}
  float s=sqrt(bd)*bs,wd=.10+.115*bl,x=s/wd;x+=.10*sin(bl*1.3-uCo.y*9.+x*3.)*smoothstep(1.,6.,bl);float run=.35+.65*pow(fract(bl*.16-uCo.y*2.2+floor(x*4.+.5)*.37),2.),lf=ln(x*4.,.4)*step(abs(x),1.35)*run*smoothstep(.0,.4,bl)*smoothstep(17.,9.,bl);c+=vec3(.42,.86,1.)*lf*uCoW.z*.9;}
 float kf=smoothstep(.50,.62,a);`);
 CO.pc=new Prog('coast mkc',f);
 // drops thrown up where the broom passes: each is born on its way, flies in its own bow and falls back
 CO.pp=new Prog('coast drops',MK.FSP,`#version 300 es
precision highp float;precision highp int;`+MK.GL+`uniform vec4 uCo,uCoP,uWk[18];out vec4 mkC;out vec3 mkQ;flat out float mkI;
void main(){mkQ=vec3(0.);mkI=0.;mkC=vec4(0.);gl_PointSize=1.;gl_Position=vec4(3.,3.,3.,1.);float n=float(gl_VertexID),L=.42,T=uCo.y+L*mkH(vec3(n,3.,1.)),c=floor(T/L),a=T-c*L;vec4 h=vec4(mkH(vec3(n,c,1.)),mkH(vec3(n,c,2.)),mkH(vec3(n,c,3.)),mkH(vec3(n,c,4.)));float g=a*30./uCoP.y*uCoP.x,j=g<3.?g*2.:g+3.;if(j>16.9)return;int i=int(j);vec4 p0=mix(uWk[i],uWk[i+1],fract(j));if(p0.w<=0.)return;vec2 e=vec2(uWk[i].x-uWk[i+1].x,-(uWk[i].y-uWk[i+1].y));e/=max(length(e),1e-4);
 vec3 p=vec3(p0.x,0.,-p0.y);float vy=1.+2.6*h.x*h.x,y=vy*a-2.45*a*a;if(y<-.02)return;p.y=y;p.xz+=vec2(-e.y,e.x)*(h.y*2.-1.)*(.10+2.2*a)+e*(h.z-.2)*3.*a;vec3 v=transpose(mat3(uMkW))*(p-uMkW[3].xyz);if(v.z>-.25)return;gl_Position=vec4(v.xy/uMkM.xy,0.,-v.z);gl_PointSize=clamp(uCoP.w*(.03+.05*h.w*h.w)/-v.z,1.2,9.);mkC=vec4(mix(vec3(.35,.75,1.),vec3(.9,.97,1.),h.w),uCoP.z*smoothstep(0.,.05,a)*smoothstep(L,L*.6,a));}`);MK.busy--;};
{const one=MK.one,film1=MK.film1;
 MK.one=(i,k,out)=>{if(MK.SC[i].name!=='coast')return one(i,k,out);CO.init();const S=MK.SC[i],p=MK.pr,d=p.d,c=p.c,v=MK.vAt(S,k),n=TEMPO.at(v),j=journeyAt(n);
  CO.k=k;CO.t=v/30;CO.loose=k>S.n+MK.OUTK[0]?1:0;CO.f=j.f(j.i);CO.out=1-sstep(22,42,k);CO.wv=[sstep(-12,30,k),CO.t,sstep(0,10,k)*(1-sstep(36,54,k)),1-.85*sstep(24,42,k)];CO.on=1;p.d=CO.pd;p.c=CO.pc;
  try{return one(i,k,out);}finally{CO.on=0;p.d=d;p.c=c;}};
 MK.film1=(...a)=>{if(!CO.on)return film1(...a);/* the way of the broom over the water, in the axes of the ships; the eye of the stage may stand in those of the headland */
  const w=SCENES.D&&SCENES.D.wake?SCENES.D.wake(CO.f):CO.wk,set=()=>{const D=CO.eye&&MK.cam?V.sub(MK.cam.pos,CO.eye.pos):[0,0,0],o=w.slice();for(let i=0;i<72;i+=4){o[i]+=D[0];o[i+1]-=D[2];}const u={uCo:[CO.loose,CO.t,0,0],uCoW:CO.wv,uWk:o};MK.busy++;const cp=MK.cp;CO.pd.use(u);CO.pc.use(u);CO.pp.use(u);gl.useProgram(cp);MK.busy--;};
  set();film1(...a);set();if(CO.wv[2]>0){MK.busy++;MK.PT.bind();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);CO.pp.use({...MK.R,uCoP:[1,.8,CO.wv[2],MK.PT.h*MK.cam.F*.5]});gl.bindVertexArray(MK.qv);MK.own.drawArrays.call(gl,gl.POINTS,0,900);gl.bindVertexArray(null);gl.disable(gl.BLEND);MK.busy--;}};}
