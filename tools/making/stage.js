// ---------- the making of: the world forms itself around her ----------
// Put into the page by draw.mjs before boot(); nothing in src/ or index.html knows of it. Every draw call of the film is caught here. A solid thing is drawn again by twins of its own program, with the same vertex step,
// so every leaf, wheel and lock of hair is the real one: as points (dust), as lines (a net of its own corners) and as matt form. Every point of the room has a radius r (how far from her, by the logarithm of the distance,
// with a noise of its own for each piece), and the front of making runs outward through r. The age A = front - r says what a place is at this moment:
//   A < 0 dust that streams together | 0 .. net of lines | .12 .. clay that settles into its place | .30 .. the light of the film on it | .41 .. colour soaks in | .52 .. the finished film
// At the end of a scene a second front (U) runs outward: what it has passed comes loose into points in its own colours, and they stream past her.
const MK={SOFT:`vec3 soft(vec3 c){float m=max(c.r,max(c.g,c.b));return c/(1.+m*.75);}`,set0:Prog.prototype.set,busy:0,on:0,p2p:new Map(),cp:null,fb:null,vp:[0,0,0,0],nets:new Map(),stat:{},pass:''};
Prog=class extends Prog{constructor(name,fs,vs){super(name,fs,vs);this.name=name;this.mfs=fs;this.mvs=vs;MK.p2p.set(this.p,this);}
 set(k,v){if(v!=null){const o=this.mv||(this.mv={});o[k]=ArrayBuffer.isView(v)?v.slice():Array.isArray(v)?v.slice():v;}return super.set(k,v);}};
{const G=WebGL2RenderingContext.prototype,own=MK.own={};for(const n of['useProgram','bindFramebuffer','viewport','drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'])own[n]=G[n];
 G.useProgram=function(p){MK.cp=p;return own.useProgram.call(this,p);};
 G.bindFramebuffer=function(t,f){if(t!==this.READ_FRAMEBUFFER)MK.fb=f;return own.bindFramebuffer.call(this,t,f);};
 G.viewport=function(...a){MK.vp=a;return own.viewport.apply(this,a);};
 G.drawArrays=function(m,o,n){return MK.draw(this,'drawArrays',[m,o,n],m,n,0);};
 G.drawElements=function(m,n,t,o){return MK.draw(this,'drawElements',[m,n,t,o],m,n,0);};
 G.drawArraysInstanced=function(m,o,n,i){return MK.draw(this,'drawArraysInstanced',[m,o,n,i],m,n,i);};
 G.drawElementsInstanced=function(m,n,t,o,i){return MK.draw(this,'drawElementsInstanced',[m,n,t,o,i],m,n,i);};}
// what each draw call is: 'full' a pass over the whole picture, 'solid' a thing, 'air' something see-through in the picture, 'small' a pass over a smaller copy, '' all else (shadow maps, mirrors, data)
MK.kind=(g,P,n)=>{const v=MK.vp,big=v[2]>=W*.9&&v[3]>=H*.9&&Math.abs(v[2]/v[3]-W/H)<.03;if(!big)return v[2]>=W*.2&&Math.abs(v[2]/v[3]-W/H)<.05&&(!P||!P.mvs)?'small':'';if(!P||!P.mvs||n===3)return'full';return g.isEnabled(g.DEPTH_TEST)&&g.getParameter(g.DEPTH_WRITEMASK)?'solid':'air';};
// pass: 'film' the picture itself and form with distance; 'bare' form only; 'line' the second round: lines and points, compared with the distance of the first
MK.draw=(g,fn,a,m,n,inst)=>{const f=MK.own[fn];if(!MK.on||MK.busy||n<=0)return f.apply(g,a);const P=MK.p2p.get(MK.cp),k=MK.kind(g,P,n),ln=MK.pass==='line';
 if(!ln&&P){if(k==='full'&&P.name==='mblur'&&P.mv.uC&&P.mv.uV&&P.mv.uPass!==2)MK.catch(P,1,!MK.S.at);if(P.name==='hilay'&&P.mv.uL)MK.cloud(P);}
 if(m>=4&&P&&P.mvs){if(k==='solid'){if(!(MK.S.skip&&MK.S.skip.test(P.name)))MK.twin(g,fn,a,m,n,inst,P,0);}else if(ln&&(k==='air'&&MK.S.air||MK.S.also===P.name))MK.twin(g,fn,a,m,n,inst,P,1);}
 if(MK.pass!=='film'&&k!=='')return;if(MK.bare&&P&&MK.S.star.hide.test(P.name))return;return f.apply(g,a);};
MK.GL=`uniform mat4 uMkW;uniform vec4 uMkR,uMkK,uMkM,uMkZ,uMkQ;
float mkH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float mkNo(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mkH(i),mkH(i+vec3(1,0,0)),f.x),mix(mkH(i+vec3(0,1,0)),mkH(i+vec3(1,1,0)),f.x),f.y),mix(mix(mkH(i+vec3(0,0,1)),mkH(i+vec3(1,0,1)),f.x),mix(mkH(i+vec3(0,1,1)),mkH(i+vec3(1,1,1)),f.x),f.y),f.z);}
// the radius of a place: its distance, a slow noise of the room, the noise of its piece (id), later the higher it is over the ground
float mkNl(vec3 w,float d){float l=log2(max(d*uMkQ.y/22.,1.)),f=floor(l);w*=uMkQ.y*exp2(-f);return mix(mkNo(w),mkNo(w*.5),l-f);}
float mkRad(vec3 w,float id){if(uMkM.z>.5)return clamp((w.y+.75)/1.75,-.1,1.2)*.62+(id-.5)*.10+(mkNo(w*7.)-.5)*.10;float d=max(dot(w-uMkW[3].xyz,-uMkW[2].xyz),.01);
 return clamp(log(max(d,uMkR.y)/uMkR.y)/log(uMkR.z/uMkR.y),0.,1.1)+uMkK.w+(id-.5)*uMkQ.x*mix(1.,.35,smoothstep(80.,700.,d))+(mkNl(w,d)-.5)*(.13+uMkQ.z)+(mkNl(w*4.3,d*4.3)-.5)*.05+uMkK.z*clamp(w.y-uMkK.y,0.,30.);}
`;
// the vertex step of the film, and after it: where this corner is at its age. uMkK: seed, height of the ground, later by height, own delay; uMkM: tangent of half the picture, 1 for her, 1 when the pieces are instances; uMkZ: depth of the lens; uMkP: how a piece comes (fly, sink, mode, height)
MK.VSX=(vs,pt)=>vs.replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void mkVM()')+'\n'+MK.GL+`uniform vec4 uMkP;out vec3 mkQ;flat out float mkI;${pt?'out vec4 mkC;uniform sampler2D uMkG,uMkT;uniform vec4 uMkS;uniform vec3 uMkB;':''}
vec4 mkClip(vec3 w){vec3 v=transpose(mat3(uMkW))*(w-uMkW[3].xyz);return vec4(v.xy/uMkM.xy,uMkZ.x*v.z+uMkZ.y,-v.z);}
void main(){mkVM();vec4 c=gl_Position;float id=fract(sin(float(gl_InstanceID)*12.9898+uMkK.x*78.233)*43758.5453);vec3 w=(uMkW*vec4(c.xy*uMkM.xy,-c.w,1.)).xyz;mkQ=w;mkI=id;if(c.w<-1e3||abs(c.w)>1e7)return;
 float r=mkRad(w,id),A=uMkR.x-r;`+(pt?`
 float h1=mkH(vec3(float(gl_VertexID%4096),float(gl_InstanceID%4096)+3.,uMkK.x*97.+float(gl_VertexID/4096))),h2=fract(h1*61.7),h3=fract(h1*977.3);gl_PointSize=1.;mkC=vec4(0.);float X=uMkR.w>-8.?r-uMkR.w:1.;
 if(h1>uMkS.x||c.w<.05||(X>.03&&(A<-.75||A>.16))||X<-.62){gl_Position=vec4(3.,3.,3.,1.);return;}
 vec2 u=c.xy/c.w*.5+.5;float see=0.;vec3 col=uMkB;if(u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.&&uMkS.w>0.){float g=abs(textureLod(uMkG,u,0.).w);if(g>0.&&abs(g-c.w)<c.w*.06+.05){see=1.;col=pow(textureLod(uMkT,u,0.).rgb,vec3(2.2))*1.6+.02;}}
 vec3 s=vec3(h1/uMkS.x,h2,h3)*2.-1.,p=w;float a=1.,z=1.;float d=c.w;
 if(X<=.03){float q=clamp((.03-X)/.65,0.,1.);a=smoothstep(0.,.06,q)*(1.-smoothstep(.55,1.,q))*(see>.5?1.:.12);p+=uMkW[2].xyz*d*(1.35*q*q+.10*q)*(.6+.8*h2)+(s*.20+vec3(0.,.10,0.))*d*q+vec3(sin(q*5.+h1*6.3),cos(q*4.+h2*6.3),sin(q*3.+h3*6.3))*.05*d*q;z=1.+q*.8;col=col*1.5+.05*uMkB+max(max(col.r,col.g),col.b)*.2;col=col/max(1.,max(max(col.r,col.g),col.b)*1.25);}
 else{float q=clamp(-A/.75,0.,1.),t=6.283*(h2+q*.8);a=smoothstep(1.,.45,q)*mix(1.,.45,q)*(1.-smoothstep(.02,.16,A));p+=(s*.55+vec3(cos(t),sin(t*1.3),sin(t))*.45)*q*q*d*uMkS.z;p+=uMkW[2].xyz*d*.25*q*q*(h3-.2);col=mix(uMkB,col,smoothstep(.8,.0,q)*.8+.12);col*=1.+1.5*exp(-A*A*900.);}
 gl_Position=mkClip(p);float e=gl_Position.w;if(e<.12){gl_Position=vec4(3.,3.,3.,1.);return;}float px=uMkS.y*z*(.55+.9*h3*h3)*clamp(3.2/pow(e,.42),.55,2.6);gl_PointSize=max(px,1.);mkC=vec4(col,a*min(1.,px*px)*smoothstep(.12,1.2,e)*(X<=.03?1.:mix(1.,uMkS.w>1.5?.10:.30,clamp(log(max(d,uMkR.y)/uMkR.y)/log(uMkR.z/uMkR.y),0.,1.))));}`:`
 float e=smoothstep(.0,.27,A),k=1.-e;k*=k;vec3 p=w;float d=c.w;
 if(uMkP.z>1.5&&uMkP.z<2.5){float g=smoothstep(-.02,.30,A);g+=.10*sin(g*3.1416)*sin(A*34.);p.y=mix(uMkK.y,p.y,g);}   // the sea: a flat grid, lifted
 else if(uMkP.z>.5&&uMkP.z<1.5){}   // a town: up out of its plan, storey by storey (cut off in the fragment step)
 else if(k>0.){vec3 h=uMkM.w>.5?vec3(id,fract(id*57.3),fract(id*311.7))-.5:vec3(mkNo(w*uMkQ.y*2.+7.),mkNo(w*uMkQ.y*2.+31.),mkNo(w*uMkQ.y*2.+57.))-.5;p+=h*k*d*uMkP.x;p.y-=k*uMkP.y*(.4+id);}
 if(k>0.||uMkP.z>.5)gl_Position=mkClip(p);}`);
MK.CUT=`uniform vec4 uMkP;bool mkCut(vec3 w,float id){if(uMkP.z<.5||uMkP.z>1.5)return false;vec2 c=(floor(w.xz/22.)+.5)*22.;float h=mkH(vec3(c,4.)),A=uMkR.x-mkRad(vec3(w.x,uMkK.y,w.z),id)-.06*h;return w.y-uMkK.y>floor(uMkP.w*pow(clamp(A/.30,0.,1.),1.5)*(.7+.6*h)/3.2)*3.2+2.;}`;
MK.FSG=`layout(location=0)out vec4 mkO;in vec3 mkQ;flat in float mkI;`+MK.GL+MK.CUT+`uniform vec4 uMkV;void main(){float r=mkRad(mkQ,mkI);if(uMkR.x-r<0.||mkCut(mkQ,mkI))discard;mkMain();float d=1./gl_FragCoord.w;vec3 p=vec3((gl_FragCoord.xy*uMkV.zw*2.-1.)*uMkM.xy*d,-d);vec3 n=cross(dFdx(p),dFdy(p));float l=length(n);n=l>0.?n/l:vec3(0.,0.,1.);if(dot(n,p)>0.)n=-n;
 n.xy/=1.+max(n.z,-.98);/* on a plane */mkO=vec4(clamp(n.xy,-7.,7.),r+8.,d);}`;
MK.FSW=`layout(location=0)out vec4 mkO;in vec3 mkQ;flat in float mkI;`+MK.GL+MK.CUT+`uniform sampler2D uMkG;uniform vec4 uMkV,uMkC;uniform float uMkL;void main(){float A=uMkR.x-mkRad(mkQ,mkI);if(A<0.||A>.42||mkCut(mkQ,mkI))discard;float d=1./gl_FragCoord.w;vec2 u=gl_FragCoord.xy*uMkV.zw;ivec2 n=textureSize(uMkG,0),c=ivec2(u*vec2(n));float g=0.;for(int i=0;i<9;i++){float q=texelFetch(uMkG,clamp(c+ivec2(i%3-1,i/3-1),ivec2(0),n-1),0).w;g=max(g,q<=0.?1e6:q);}
 if(d>g+uMkL+d*.012)discard;float on=smoothstep(0.,.03,A)*(1.-smoothstep(.16,.40,A)),s=clamp(log(max(d,uMkR.y)/uMkR.y)/log(uMkR.z/uMkR.y),0.,1.);mkO=vec4(uMkC.rgb*mix(1.15,uMkV.x,s)*(1.+2.2*exp(-A*A*1500.)*(1.-.7*s)),1.)*uMkC.a*on;}`;
MK.FSP=`in vec4 mkC;in vec3 mkQ;flat in float mkI;layout(location=0)out vec4 mkO;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=mkC.a*(1.-r)*(1.-r*.5);mkO=vec4(mkC.rgb*a,a);}`;
MK.outs=s=>s.replace(/(layout\s*\([^)]*\)\s*)?\bout\s+((?:highp|mediump)\s+)?(vec[234]|float)\s+([\w\s,]+);/g,'$3 $4;');
MK.wear=(q,P,mv)=>{gl.useProgram(q.p);for(const n in mv)MK.set0.call(q,n,mv[n]);for(const n of q.rest)if(mv[n]==null){const e=q.u[n],v=gl.getUniform(P.p,P.u[n].l);if(v==null)continue;if(e.unit!=null)gl.uniform1i(e.l,v);else if(e.s===1)MK.set0.call(q,n,v);}};
// the twins: g form, w lines, p points
MK.two=(P,k)=>{const T=P.mk||(P.mk={});if(T[k]!==undefined)return T[k];MK.busy++;let q=null;try{q=new Prog({g:'form ',w:'line ',p:'dust '}[k]+P.name,k==='g'?MK.outs(P.mfs).replace(/void\s+main\s*\(\s*(void)?\s*\)/,'void mkMain()')+'\n'+MK.FSG:k==='w'?MK.FSW:MK.FSP,MK.VSX(P.mvs,k==='p'));
  for(const n in q.u)if(q.u[n].unit!=null){if(P.u[n]&&P.u[n].unit!=null)q.u[n].unit=P.u[n].unit;else q.u[n].unit=n==='uMkG'?30:n==='uMkT'?31:q.u[n].t===gl.SAMPLER_2D?29:q.u[n].t===gl.SAMPLER_3D?28:27;gl.useProgram(q.p);gl.uniform1i(q.u[n].l,q.u[n].unit);}
  q.rest=Object.keys(q.u).filter(n=>!n.startsWith('uMk')&&P.u[n]);}catch(e){MK.stat['no twin '+k+' '+P.name]=String(e.message).slice(0,400);q=null;}finally{MK.busy--;}return T[k]=q;};
MK.HERS=/^(form.*|ghead|gbody|gdress|rbow|rcat|catg|rlock|rstr|rstraw|rhead|rbody|rdress|bent|outfirm|outspark|five|touch1|objf)$/;
MK.herOf=P=>(MK.fb===POST.fg.fb||MK.fb===POST.fg.mfb)&&(MK.HERS.test(P.name)||P.name==='rcar');
// the eye of a program, out of its own matrix (for her: in the axes of her own body)
MK.eyes=new WeakMap();
MK.eye=P=>{const m=P.mv&&(P.mv.uVPo||P.mv.uVP||P.mv.uPV);if(!m||m.length!==16)return null;let e=MK.eyes.get(m);if(e!==undefined)return e;const r=i=>[m[i],m[i+4],m[i+8],m[i+12]],x=r(0),y=r(1),zz=r(2),w=r(3),l=q=>Math.hypot(q[0],q[1],q[2]),fx=l(x),fy=l(y),lw=l(w);e=null;
 if(Math.abs(fy/fx-W/H)<.06&&Math.abs(lw-1)<.02){const X=x.map(v=>v/fx),Y=y.map(v=>v/fy),Z=w.map(v=>-v),p=[0,1,2].map(i=>-(X[i]*X[3]+Y[i]*Y[3]+Z[i]*Z[3])),A=zz[0]*Z[0]+zz[1]*Z[1]+zz[2]*Z[2];e={w:new Float32Array([X[0],X[1],X[2],0,Y[0],Y[1],Y[2],0,Z[0],Z[1],Z[2],0,...p,1]),F:fy,Fx:fx,pos:p,z:[A,zz[3]+A*(Z[0]*p[0]+Z[1]*p[1]+Z[2]*p[2]),0,0]};}MK.eyes.set(m,e);return e;};
MK.seed=(P,a,n,fn)=>{let h=2166136261;for(const c of P.name+n+':'+(fn.startsWith('drawElements')?a[3]:a[1]))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return(h%9973)/9973;};
MK.vals=(q,P,her,E,seed,R,inst,k)=>{const S=MK.S,gr=S.first&&S.first.test(P.name),lt=S.late&&S.late.test(P.name),qt=S.quiet&&S.quiet.test(P.name),bl=MK.U>-8&&P.name==='life'&&!inst&&MK.S.mode===1;/* what she holds in her hand comes loose last */MK.set0.call(q,'uMkW',E.w);MK.set0.call(q,'uMkR',[her?MK.QH:MK.Q,S.d0,S.d1,her&&!MK.herOut?-9:MK.U]);MK.set0.call(q,'uMkK',[seed,S.y0??-1e5,S.rise||0,MK.starNow?MK.Q-MK.QS:bl?.6:qt?-.34:gr?-.10:lt?.10:0]);MK.set0.call(q,'uMkM',[1/E.Fx,1/E.F,her?1:0,inst>1?1:0]);MK.set0.call(q,'uMkZ',E.z);MK.set0.call(q,'uMkQ',MK.starNow?[.05,1/S.star.cell,.5,0]:[inst>1?.16:S.piece??.10,1/(S.cell||12),0,0]);
 MK.set0.call(q,'uMkP',her?[.10,0,0,0]:gr&&S.mode!==2?[0,S.drop||0,0,0]:[S.fly??.22,S.sink??1.5,S.mode||0,S.high||0]);MK.set0.call(q,'uMkV',[inst>40?.05:.34,0,1/R.w,1/R.h]);};
MK.twin=(g,fn,a,m,n,inst,P,air)=>{const her=MK.herOf(P),S=MK.S,star=!her&&S.star&&MK.QS<1.5&&S.star.re.test(P.name);MK.starNow=star;if(star&&MK.pass==='film'&&MK.bare)return;if(!her&&S.quiet&&S.quiet.test(P.name))return;if(her&&!MK.herOn){if(MK.pass==='line')return;}const E=MK.eye(P)||MK.cam;if(!E)return;if(!her&&!MK.cam&&!air)MK.cam=E;const fb=MK.fb,v=MK.vp,seed=MK.seed(P,a,n,fn);MK.busy++;
 const st=[g.BLEND,g.DEPTH_TEST,g.SAMPLE_ALPHA_TO_COVERAGE].map(x=>[x,g.isEnabled(x)]),df=g.getParameter(g.DEPTH_FUNC),dm=g.getParameter(g.DEPTH_WRITEMASK),cm=g.getParameter(g.COLOR_WRITEMASK),bs=[g.BLEND_SRC_RGB,g.BLEND_DST_RGB,g.BLEND_SRC_ALPHA,g.BLEND_DST_ALPHA].map(x=>g.getParameter(x)),at=g.getParameter(g.ACTIVE_TEXTURE);g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);g.colorMask(true,true,true,true);
 if(MK.pass!=='line'){const q=air||her&&!MK.herOn?null:MK.two(P,'g');if(q){const R=her?MK.G1:star?MK.G2:MK.G0;R.bind();g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LEQUAL);MK.wear(q,P,P.mv);MK.vals(q,P,her,E,seed,R,inst,'g');MK.own[fn].apply(g,a);}}
 else{const vao=g.getParameter(g.VERTEX_ARRAY_BINDING),net=MK.net(g,fn,a,m,n,P,vao,her);if(net.n){const eb=g.getParameter(g.ELEMENT_ARRAY_BUFFER_BINDING);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,net.b);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.disable(g.DEPTH_TEST);const D=her?MK.D1:star?MK.D2:MK.D0,small=inst>40&&net.nt<90,part=her?(inst>1?.10:1):small?(S.small||.14):1,k=inst?Math.max(1,Math.min(Math.ceil(inst*part),Math.ceil(4e5/net.n))):0;
   const go=(mode,c)=>inst?MK.own.drawElementsInstanced.call(g,mode,c,g.UNSIGNED_INT,0,k):MK.own.drawElements.call(g,mode,c,g.UNSIGNED_INT,0);
   const Q=her?MK.QH:MK.Q;let q=Q>-.05&&Q<1.9&&!(S.quiet&&S.quiet.test(P.name))?MK.two(P,'w'):null;if(q){const R=her?MK.W1:MK.W0,dens=net.n<6000&&!inst&&!her?1.9:inst?1/(1+Math.max(0,inst*net.n/4e5)):1/(1+net.n/2e5),c=her?[1.,.66,.40]:S.line||[.24,.62,1.];R.bind();MK.wear(q,P,P.mv);MK.vals(q,P,her,E,seed,R,inst,'w');MK.set0.call(q,'uMkG',D.tex[0]);MK.set0.call(q,'uMkC',[...c,(air?.35:1)*(her?(inst>1?.18:.40):small?.30:.42)*(.35+.65*dens)]);MK.set0.call(q,'uMkL',net.cell*.7+.01);go(g.LINES,net.n);}
   q=(MK.U>-8||Q<1.5)?MK.two(P,'p'):null;if(q){const R=MK.PT;R.bind();g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);MK.wear(q,P,P.mv);MK.vals(q,P,her,E,seed,R,inst,'p');const tot=net.n*Math.max(1,k),want=(her?2600:inst>1?700:4200)*(S.dust||1)*(MK.U>-8?(inst>1?1.3:4):1);MK.set0.call(q,'uMkS',[Math.min(1,want/tot),(S.grain||1.25)*(MK.U>-8?1.5:1)*R.h/720,her?.35:S.swirl||.42,inst>40?2:1]);MK.set0.call(q,'uMkB',her?[1.,.72,.45]:S.dustc||[.35,.62,1.]);MK.set0.call(q,'uMkG',MK.D0.tex[0]);MK.set0.call(q,'uMkT',(MK.tone||POST.black).tex?MK.tone.tex[0]:POST.black);go(g.POINTS,net.n);}
   g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,eb);}}
 for(const[x,o]of st)o?g.enable(x):g.disable(x);g.depthFunc(df);g.depthMask(dm);g.colorMask(...cm);g.blendFuncSeparate(...bs);g.activeTexture(at);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(...v);g.useProgram(P.p);MK.busy--;};
// ---- nets: the corners of a thing are gathered in cells of a grid; what is left of its triangles are the edges of a coarser net that still stands on its real corners (so it bends, sways and swings with it)
MK.herNet={gdress:1300,gbody:700,ghead:420,rcat:150,rcar:1800,rbow:160};
MK.net=(g,fn,a,m,n,P,vao,her)=>{const el=fn.startsWith('drawElements'),off=el?a[3]:a[1],eb=el?g.getParameter(g.ELEMENT_ARRAY_BUFFER_BINDING):null,key=(el?'e':'a')+m+':'+off+':'+n;let M_=MK.nets.get(vao);if(!M_)MK.nets.set(vao,M_=new Map());if(M_.has(key))return M_.get(key);
 let I;if(el){const T=a[2],A=T===g.UNSIGNED_INT?Uint32Array:T===g.UNSIGNED_SHORT?Uint16Array:Uint8Array;I=new A(n);g.getBufferSubData(g.ELEMENT_ARRAY_BUFFER,off,I);}else{I=new Uint32Array(n);for(let i=0;i<n;i++)I[i]=off+i;}
 let hi=0;for(let i=0;i<I.length;i++)if(I[i]>hi)hi=I[i];
 // the place of the corners: the first attribute with three or four numbers that is not one of the instances
 let pos=null;const loc=g.getAttribLocation(P.p,'aP');for(const l of[loc,0,1,2]){if(l<0||l==null||!g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_ENABLED)||g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_DIVISOR))continue;const s=g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_SIZE);if(s<3||g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_TYPE)!==g.FLOAT)continue;
  const b=g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),st=g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_STRIDE)||s*4,o=g.getVertexAttribOffset(l,g.VERTEX_ATTRIB_ARRAY_POINTER),ab=g.getParameter(g.ARRAY_BUFFER_BINDING);g.bindBuffer(g.ARRAY_BUFFER,b);const sz=g.getBufferParameter(g.ARRAY_BUFFER,g.BUFFER_SIZE),nn=Math.min(hi+1,Math.floor((sz-o)/st)),D=new Float32Array(Math.floor((sz-o)/4));g.getBufferSubData(g.ARRAY_BUFFER,o,D);g.bindBuffer(g.ARRAY_BUFFER,ab);
  pos=new Float32Array((hi+1)*3);for(let i=0;i<nn;i++)for(let c=0;c<3;c++)pos[i*3+c]=D[i*st/4+c];break;}
 const tri=[];if(m===g.TRIANGLES)for(let i=0;i+2<n;i+=3)tri.push(I[i],I[i+1],I[i+2]);else for(let i=0;i+2<n;i++){if(m===g.TRIANGLE_FAN)tri.push(I[0],I[i+1],I[i+2]);else tri.push(I[i],I[i+1],I[i+2]);}
 const nt=tri.length/3;let rep=null,cell=0;const cap=MK.S.net||4000,most=her?MK.herNet[P.name]||600:cap;
 if(pos&&nt>most){let lo=[1e9,1e9,1e9],h=[-1e9,-1e9,-1e9];const see=new Uint8Array(hi+1);for(const i of tri)see[i]=1;for(let i=0;i<=hi;i++)if(see[i])for(let c=0;c<3;c++){const v=pos[i*3+c];if(v<lo[c])lo[c]=v;if(v>h[c])h[c]=v;}
  // cells so large that about 'most' triangles are left: the surface of the thing decides
  let A=0;for(let t=0;t<nt;t++){const[a1,b1,c1]=[tri[t*3]*3,tri[t*3+1]*3,tri[t*3+2]*3],ux=pos[b1]-pos[a1],uy=pos[b1+1]-pos[a1+1],uz=pos[b1+2]-pos[a1+2],vx=pos[c1]-pos[a1],vy=pos[c1+1]-pos[a1+1],vz=pos[c1+2]-pos[a1+2];A+=.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);}
  cell=Math.sqrt(A/most*2);if(cell>0&&isFinite(cell)){rep=new Uint32Array(hi+1);const C=new Map();for(let i=0;i<=hi;i++){if(!see[i])continue;const k=Math.floor((pos[i*3]-lo[0])/cell)+','+Math.floor((pos[i*3+1]-lo[1])/cell)+','+Math.floor((pos[i*3+2]-lo[2])/cell);let r=C.get(k);if(r===undefined)C.set(k,r=i);rep[i]=r;}}}
 const E=new Set(),L=[],N=hi+1,edge=(p,q)=>{if(p===q)return;const k=p<q?p*N+q:q*N+p;if(E.has(k))return;E.add(k);L.push(p,q);};let R=rep;
 // the same corner often stands there several times (hard edges): one of them is enough
 if(!R&&pos){R=new Uint32Array(N);const C=new Map();for(let i=0;i<N;i++){const k=pos[i*3]+','+pos[i*3+1]+','+pos[i*3+2];let r=C.get(k);if(r===undefined)C.set(k,r=i);R[i]=r;}}
 for(let t=0;t<nt;t++){let p=tri[t*3],q=tri[t*3+1],r=tri[t*3+2];if(R){p=R[p];q=R[q];r=R[r];if(rep&&(p===q||q===r||p===r))continue;}edge(p,q);edge(q,r);edge(r,p);}
 const b=g.createBuffer(),ks=g.getParameter(g.ELEMENT_ARRAY_BUFFER_BINDING);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(L),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ks);
 const o={b,n:L.length,cell,nt};M_.set(key,o);return o;};

// the world before the effects: what goes into the motion blur
MK.keep=fn=>{MK.busy++;const fb=MK.fb,v=MK.vp,cp=MK.cp,P=MK.p2p.get(cp),at=gl.getParameter(gl.ACTIVE_TEXTURE),b=gl.isEnabled(gl.BLEND),d=gl.isEnabled(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fn();if(b)gl.enable(gl.BLEND);if(d)gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...v);gl.useProgram(cp);for(const n in P.mv)if(P.u[n]&&P.u[n].unit!=null)P.set(n,P.mv[n]);gl.bindVertexArray(FSQ);gl.activeTexture(at);MK.busy--;};
MK.put=(rt,t)=>{rt.bind();fsq(MK.copy,{uC:t});};
MK.catch=(P,z,c)=>MK.keep(()=>{const{uC,uV}=P.mv;if(c)MK.put(MK.EC,uC);if(z){MK.put(MK.EZ,uV);MK.gotZ=1;}});
// the layer of the clouds (its light and how much it covers), caught where the film lays it over the sky
MK.cloud=P=>MK.keep(()=>{const t=P.mv.uL;MK.CL.bind();fsq(MK.pcl||=new Prog('mkcl','in vec2 uv;out vec4 o;uniform sampler2D uC;uniform vec2 uE;void main(){vec4 s=vec4(0.);float w=0.;for(int j=-4;j<=4;j++)for(int i=-4;i<=4;i++){float k=exp(-float(i*i+j*j)*.12);s+=texture(uC,uv+vec2(i,j)*uE)*k;w+=k;}o=s/w;}'),{uC:t,uE:[1/900,1/506]});MK.gotC=1;});
{const f=finishFrame;MK.finish=f;finishFrame=function(src,g,seed,target){if(MK.on&&!MK.busy){if(MK.pass!=='film')return;MK.fin=[g,seed];if(MK.S.at==='end'){MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);MK.put(MK.EC,src.tex[0]);MK.busy--;}}return f(src,g,seed,target);};}
// she flies on without a break from the world of one scene into the next: around the change her pose, her place before the eye and the broom glide from the one to the other, as at the links of the film
{const f=riderUpdate;riderUpdate=function(it){if(MK.on&&it&&it.kind==='rider2'&&!it.mkd&&!(JX&&JX.peek)&&it.cam&&it.m){it.mkd=1;const rel=M.mul(M.invRigid(it.cam.w),it.m),own={rel,F:it.cam.F,P:it.P,broom:it.broom,f:it.f};MK.me=own;const o=MK.mix&&MK.mix.o,w=o?MK.mix.w:0;
  if(o&&w>0){try{const F=Math.exp(mix(Math.log(own.F),Math.log(o.F),w)),m=placesBetween(own,o,w,F),z=own.F/F,mz=m.map((v,i)=>i%4===2?v*z:v);it.m=M.mul(it.cam.w,mz);if(it.pcam)it.pm=M.mul(it.pcam.w,mz);it.mr=M.mul(it.cam.w,m);it.P=it.P0=posesBetween(own.P,o.P,w);it.broom=between(own.broom,o.broom,w);it.mix={b:o.f,t:w};it.lit=null;}catch(e){MK.stat.mix=e.message;}}}return f(it);};}
MK.herAt=v=>{const k=MK.herC||=new Map();if(k.has(v))return k.get(v);const s=[MK.S,MK.pass,MK.mix,MK.Q,MK.cam];MK.S={};MK.pass='peek';MK.mix=null;MK.me=null;MK.on=1;const d=MK.draw;MK.draw=(g,fn,a,m,n,i)=>{const P=MK.p2p.get(MK.cp),q=MK.kind(g,P,n);return q===''?MK.own[fn].apply(g,a):undefined;};try{drawFlight(v,{target:MK.FI.fb});}finally{MK.draw=d;MK.on=0;[MK.S,MK.pass,MK.mix,MK.Q,MK.cam]=s;}const me=MK.me;k.set(v,me);return me;};
MK.init=()=>{MK.busy++;const d={depth:true,nearest:true};MK.G0=new RT(W,H,1,{...d,fmt:gl.RGBA32F});MK.G1=new RT(W,H,1,{...d,fmt:gl.RGBA32F});MK.G2=new RT(W,H,1,{...d,fmt:gl.RGBA32F});const nn={nearest:true,fmt:gl.RGBA32F};MK.D0=new RT(W,H,1,nn);MK.D1=new RT(W,H,1,nn);MK.D2=new RT(W,H,1,nn);MK.DD=new RT(W,H,1,nn);const lw=Math.max(W,1280),lh=Math.round(lw*H/W);MK.W0=new RT(lw,lh,1,{ms:4});MK.W1=new RT(lw,lh,1,{ms:4});MK.PT=new RT(lw,lh);
 for(const n of['EC','CL','FC','AO','AB','OV'])MK[n]=new RT(W,H);MK.EZ=new RT(W,H,1,nn);for(const n of['FI','CO','F1','C1','HT','A','B','OUT'])MK[n]=new RT(OW,OH);MK.copy=new Prog('mkcopy',FS_COPY);
 const P=(n,f,v)=>new Prog(n,f,v);MK.pr={d:P('mkd',MK.FSD),a:P('mka',MK.FSA),b:P('mkb',MK.FSB),c:P('mkc',MK.FSC),o:P('mko',MK.FSO),ov:P('mkov','in vec2 uv;out vec4 o;uniform sampler2D uC,uF;void main(){vec4 c=texture(uC,uv),f=texture(uF,uv);o=vec4(c.rgb*(1.-f.a)+f.rgb,1.);}'),hd:P('mkhd','in vec2 uv;out vec4 o;uniform sampler2D uF;void main(){vec4 f=texture(uF,uv);o=vec4(f.rgb/max(f.a,.02),1.);}'),q:P('mkq',MK.FSP,MK.VSQ)};MK.qv=gl.createVertexArray();MK.busy--;};
// ---- one scene at one moment: Q the front of making, U the front of loosening (-9: none), QH her own
// a world that is set up for the first time draws pictures of its own on the way: then all once more
MK.film=(...a)=>{const n=journeyScene.n;MK.film1(...a);if(journeyScene.n!==n)MK.film1(...a);};
MK.film1=(v,S,Q,U,QH,QS=9)=>{MK.S=S;MK.QS=QS;MK.Q=Q;MK.U=U;MK.QH=QH;MK.herOn=QH<1.4;MK.cam=null;MK.gotZ=MK.gotC=0;MK.tone=null;MK.busy++;for(const r of[MK.G0,MK.G1,MK.G2])r.bind([0,0,0,0]);for(const r of[MK.W0,MK.W1,MK.PT,MK.EC,MK.EZ])r.bind([0,0,0,0]);MK.busy--;
 const go=p=>{MK.pass=p;MK.on=1;try{drawFlight(v,{target:MK.FI.fb});}finally{MK.on=0;MK.pass='';}};const plainG=()=>({...MK.fin[0],bloom:0,vig:0,ca:0,sharp:0,fade:1}),st=S.star&&QS<1.5;MK.bare=false;if(st){go('film');MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);MK.put(MK.F1,MK.FI.tex[0]);MK.OV.bind();fsq(MK.pr.ov,{uC:MK.EC.tex[0],uF:POST.black});MK.finish(MK.OV,plainG(),MK.fin[1],MK.C1.fb);MK.put(MK.D2,MK.G2.tex[0]);MK.busy--;MK.bare=true;}go('film');MK.bare=false;MK.star=st;MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);MK.put(MK.FC,POST.fg.tex[0]);
 if(!MK.cam){/* nothing but sky and air: the eye comes from the flight itself */const n=TEMPO.at(v),j=journeyAt(n),l=j.i,J=journeyFlight(l),q=camBetween(J.w,clamp(n-J.a,0,J.N)),f=CAMS[LEGS[l].k](j.f(l)).F;MK.cam={w:new Float32Array(q),F:f,Fx:f*H/W,pos:q.slice(12,15),z:[-1,-.1,0,0]};}
 const F=MK.cam,cw=F.w,uP=[W/H/F.F,1/F.F,1/W,1/H],R={uMkW:cw,uMkR:[Q,S.d0,S.d1,U],uMkK:[.5,S.y0??-1e5,S.rise||0,S.ground??-.06],uMkM:[uP[0],uP[1],0,0],uMkZ:F.z,uMkQ:[0,1/(S.cell||12),0,0]};
 MK.DD.bind();fsq(MK.pr.d,{uG0:MK.G0.tex[0],uZ:MK.EZ.tex[0],uP,uUseZ:S.useZ&&MK.gotZ?S.useZ:0,uPl:S.plane!=null?[1,S.plane,0,0]:[0,0,0,0],...R});MK.put(MK.D0,MK.DD.tex[0]);MK.put(MK.D1,MK.G1.tex[0]);
 const[g,seed]=MK.fin,plain={...g,bloom:0,vig:0,ca:0,sharp:0,fade:1};MK.OV.bind();fsq(MK.pr.ov,{uC:MK.EC.tex[0],uF:S.at?POST.black:MK.FC.tex[0]});MK.finish(MK.OV,plain,seed,MK.CO.fb);MK.OV.bind();fsq(MK.pr.hd,{uF:MK.FC.tex[0]});MK.finish(MK.OV,plain,seed,MK.HT.fb);MK.busy--;
 MK.tone=U>-8?MK.FI:MK.CO;const c=MK.cam;go('line');MK.cam=c;MK.busy++;
 // dust for what has no corners of its own: the sky with its clouds, the road, the sea: taken from the picture and fixed to the room (directions of the sky, squares of the ground)
 MK.PT.bind();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);MK.pr.q.use({...R,uMkG:MK.D0.tex[0],uMkT:MK.tone.tex[0],uMkS:[1,(S.grain||1.25)*(MK.U>-8?1.6:1)*MK.PT.h/720,S.swirl||.42,S.skyd??1],uMkB:S.dustc||[.35,.62,1.],uN:200});gl.bindVertexArray(MK.qv);MK.own.drawArrays.call(gl,gl.POINTS,0,86000);gl.bindVertexArray(null);gl.disable(gl.BLEND);
 MK.W0.resolve();MK.W1.resolve();MK.R=R;MK.uP=uP;MK.busy--;};
MK.VSQ=`#version 300 es
precision highp float;precision highp int;`+MK.GL+`uniform vec4 uMkS;uniform vec3 uMkB;uniform sampler2D uMkG,uMkT;out vec4 mkC;out vec3 mkQ;flat out float mkI;uniform float uN;
vec4 mkClip(vec3 w){vec3 v=transpose(mat3(uMkW))*(w-uMkW[3].xyz);return vec4(v.xy/uMkM.xy,0.,-v.z);}
float skyR(vec3 r){return .42+.22*mkNo(r*5.)+.06*mkNo(r*23.)+.46*clamp(r.y*1.3,0.,1.);}
void main(){gl_PointSize=1.;gl_Position=vec4(3.,3.,3.,1.);mkC=vec4(0.);mkI=0.;mkQ=vec3(0.);float n=float(gl_VertexID),h1=mkH(vec3(n,1.,2.)),h2=mkH(vec3(n,5.,7.)),h3=mkH(vec3(n,11.,3.));vec3 w;float d,r;bool sky=gl_VertexID<70000;vec3 E=uMkW[3].xyz;
 if(sky){float y=h1*1.25-.25;float a=6.2832*h2;vec3 k=vec3(cos(a)*sqrt(max(1.-y*y,0.)),y,sin(a)*sqrt(max(1.-y*y,0.)));vec4 c=mkClip(E+k*100.);if(c.w<1.)return;vec2 u=c.xy/c.w*.5+.5;if(min(u.x,u.y)<0.||max(u.x,u.y)>1.)return;if(texture(uMkG,u).w!=0.)return;r=skyR(k);d=60.;w=E+k*d;}
 else{float i=n-70000.;vec2 u=(vec2(mod(i,160.),floor(i/160.))+.5+(vec2(h1,h2)-.5))/vec2(160.,100.);vec4 g=texture(uMkG,u);if(g.w<=0.||g.z<20.)return;d=g.w;w=E+mat3(uMkW)*vec3((u*2.-1.)*uMkM.xy,-1.)*d;float c=exp2(floor(log2(d*.035)));w.xz=(floor(w.xz/c)+.5)*c;h1=mkH(floor(w.xzy/c));h2=fract(h1*61.7);h3=fract(h1*977.3);r=mkRad(w,.5);}
 vec4 c=mkClip(w);if(c.w<.1)return;vec2 u=c.xy/c.w*.5+.5;vec3 col=uMkB;if(min(u.x,u.y)>0.&&max(u.x,u.y)<1.)col=pow(texture(uMkT,u).rgb,vec3(2.2))*1.6+.02;float A=uMkR.x-r,X=uMkR.w>-8.?r-uMkR.w:1.;if((X>.03&&(A<-.75||A>.2))||X<-.62)return;vec3 s=vec3(h1,h2,h3)*2.-1.,p=w;float a,z=1.;
 if(X<=.03){float q=clamp((.03-X)/.65,0.,1.);a=smoothstep(0.,.06,q)*(1.-smoothstep(.55,1.,q));p+=uMkW[2].xyz*d*(1.15*q*q+.1*q)*(.6+.8*h2)+s*.22*d*q;z=1.+q;col=col*1.3+.04*uMkB;}
 else{float q=clamp(-A/.75,0.,1.),t=6.283*(h2+q*.8);a=smoothstep(1.,.45,q)*mix(1.,.45,q)*(1.-smoothstep(.04,.2,A));p+=(s*.5+vec3(cos(t),sin(t*1.3),sin(t))*.4)*q*q*d*uMkS.z;col=mix(uMkB,col,smoothstep(.8,0.,q)*.8+.12);}
 vec4 e=mkClip(p);if(e.w<.12)return;float px=uMkS.y*z*(.5+.9*h3*h3)*clamp(3.2/pow(e.w,.42),.6,2.6);gl_Position=vec4(e.xy,0.,e.w);gl_PointSize=max(px,1.);mkC=vec4(col,a*min(1.,px*px)*(sky?.85*uMkS.w:.7));}`;
MK.FSD=MK.GL+`in vec2 uv;out vec4 o;uniform sampler2D uG0,uZ;uniform vec4 uP,uPl;uniform float uUseZ;   // normal (on a plane), radius (+8; +16 more when it comes from the picture's own distance), distance. What has not been made yet is not there
float z(vec2 u){return texture(uZ,u).z;}vec2 pk(vec3 n){return clamp(n.xy/(1.+max(n.z,-.98)),-7.,7.);}
void main(){vec4 w=texture(uG0,uv);float q=uUseZ>0.?z(uv):0.;vec3 v=vec3((uv*2.-1.)*uP.xy,-1.),E=uMkW[3].xyz;if(w.w>0.&&!(q>0.&&q<w.w*.96)){o=w;return;}
 if((q<=0.||q>6e4)&&uPl.x>0.){vec3 r=mat3(uMkW)*v;float t=(uPl.y-E.y)/r.y;if(r.y<0.&&t>0.&&t<5.5e4){o=vec4(pk(transpose(mat3(uMkW))*vec3(0.,1.,0.)),mkRad(E+r*t,.5)+24.,t);return;}}if(q<=0.||q>6e4){o=vec4(0.);return;}
 vec2 e=uP.zw*1.5;float a=z(uv-vec2(e.x,0.)),b=z(uv+vec2(e.x,0.)),c=z(uv-vec2(0.,e.y)),d=z(uv+vec2(0.,e.y));
#define PT(u,q) vec3((u*2.-1.)*uP.xy*q,-q)
 vec3 p=PT(uv,q),X=(a>0.&&abs(a-q)<abs(b-q)||b<=0.)?p-PT((uv-vec2(e.x,0.)),a):PT((uv+vec2(e.x,0.)),b)-p,Y=(c>0.&&abs(c-q)<abs(d-q)||d<=0.)?p-PT((uv-vec2(0.,e.y)),c):PT((uv+vec2(0.,e.y)),d)-p;vec3 n=normalize(cross(X,Y));if(!(dot(n,n)<2.))n=vec3(0.,0.,1.);if(dot(n,p)>0.)n=-n;o=vec4(pk(n),mkRad(E+mat3(uMkW)*v*q,.5)+24.,q);}`;
MK.UNP=`vec3 unp(vec2 q){float s=dot(q,q);return vec3(2.*q,1.-s)/(1.+s);}`;
MK.FSA=MK.UNP+`in vec2 uv;out vec4 o;uniform sampler2D uD;uniform vec4 uP;uniform vec3 uL;   // x: how open a point lies, y: whether the lamp reaches it
vec3 pt(vec2 u,float d){return vec3((u*2.-1.)*uP.xy*d,-d);}
void main(){vec4 g=texture(uD,uv);float d=abs(g.w);if(d<=0.){o=vec4(1.);return;}vec3 p=pt(uv,d),n=unp(g.xy);p+=n*d*.002;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),occ=0.;float rs[2];rs[0]=.018;rs[1]=.085;
 for(int k=0;k<2;k++){float R=rs[k],wr=R*2.*uP.y*d;for(int i=0;i<12;i++){float t=(float(i)+j)/12.,a=t*6.2832*5.+j*6.2832;vec2 u=uv+vec2(cos(a)*uP.z/uP.w,sin(a))*R*sqrt(t);float q=abs(texture(uD,u).w);if(q<=0.)continue;vec3 v=pt(u,q)-p;float l=length(v);occ+=max(dot(n,v)/max(l,1e-5)-.12,0.)/(1.+pow(l/wr,2.)*1.5);}}
 float ao=clamp(1.-occ/24.*1.9,0.,1.),sh=1.,len=.42*d;for(int i=0;i<20;i++){float t=(float(i)+j)/20.;vec3 q=p+uL*len*t*t;if(q.z>-.01)break;vec2 u=q.xy/(-q.z)/uP.xy*.5+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float s=abs(texture(uD,u).w);if(s>0.&&s<-q.z*(1.-.0015)-.004*len&&s>-q.z-max(.10*d,len*.3)){sh=mix(0.,.75,t*t);break;}}
 o=vec4(ao,sh,0.,1.);}`;
MK.FSB=`in vec2 uv;out vec4 o;uniform sampler2D uD,uA;uniform vec4 uP;void main(){float d=abs(texture(uD,uv).w);vec4 s=vec4(0.);float w=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){vec2 u=uv+vec2(i,j)*uP.zw*1.25;float q=abs(texture(uD,u).w),k=exp(-abs(q-d)/max(d*.03,1e-4))*exp(-float(i*i+j*j)*.1);s+=texture(uA,u)*k;w+=k;}o=s/max(w,1e-5);}`;

MK.FSC=MK.GL+MK.UNP+MK.SOFT+`in vec2 uv;out vec4 o;uniform sampler2D uD,uH,uA,uW0,uW1,uC,uF,uHT,uHA,uCl;uniform vec4 uP;uniform vec3 uL,uClay;uniform float uLoose,uHerIn,uGrid,uCloud,uHerOn,uQH,uQS;uniform sampler2D uG2,uC1,uF1;
float ln(float v,float w){float f=abs(fract(v-.5)-.5)/max(fwidth(v),1e-5);return 1.-smoothstep(w,w+1.2,f);}
float skyR(vec3 r){return .42+.22*mkNo(r*5.)+.06*mkNo(r*23.)+.46*clamp(r.y*1.3,0.,1.);}
vec3 clay(vec3 b,vec3 n,vec3 N,vec2 A){return pow(b*(vec3(1.,.965,.91)*max(dot(n,uL),0.)*A.y*.80+mix(vec3(.15,.14,.15),vec3(.34,.39,.47),.5+.5*N.y)*A.x+.04)*mix(.5,1.,A.x),vec3(.86));}
void main(){vec4 g=texture(uD,uv),hg=texture(uH,uv);float d=g.w,Q=uMkR.x,no=d<=0.?1.:0.;vec3 v=normalize(vec3((uv*2.-1.)*uP.xy,-1.)),r=mat3(uMkW)*v;bool pic=g.z>20.;float R=no>.5?skyR(r):g.z-(pic?24.:8.);if(pic)R=mix(skyR(r),R,smoothstep(.0,.07,abs(r.y)));/* the rim of the sea goes with the sky */float A=Q-R;
 vec3 bg=mix(vec3(.022,.044,.100),vec3(.007,.013,.036),smoothstep(-.25,.7,r.y)),c=bg;bg+=vec3(.02,.05,.11)*exp(-A*A*(A<0.?16.:50.))*(no>.5?.22:.6*smoothstep(0.,.07,A));c=bg;
 vec3 co=texture(uC,uv).rgb,fi=texture(uF,uv).rgb;if(uQS<2.){float t=smoothstep(.95,1.5,uQS);co=mix(co,texture(uC1,uv).rgb,t);fi=mix(fi,texture(uF1,uv).rgb,t);}float l=dot(co,vec3(.30,.59,.11));vec3 li=mix(vec3(l),co,.06)*mix(vec3(.92,.97,1.08),vec3(1.05,1.,.93),smoothstep(.15,.8,l));vec2 ao=texture(uA,uv).xy;
 float grain=0.;if(no<.5){vec3 q=uMkW[3].xyz+r*d/max(-v.z,1e-4);float c=exp2(floor(log2(max(d,.5)*.05)));grain=(mkNo(q/c)-.5)*.05;}float a=A+grain;
 if(no<.5){vec3 n=unp(g.xy),N=mat3(uMkW)*n,w=uMkW[3].xyz+r*d/max(-v.z,1e-4);vec3 net=bg+vec3(.010,.030,.062)*(.3+.7*max(dot(n,-v),0.))*smoothstep(0.,.06,A);
  if(pic&&uGrid>0.){float z=log2(max(d,.5)*uGrid),f=fract(z),c0=exp2(floor(z)),k=0.;for(int i=0;i<2;i++){vec2 q=w.xz/(c0*(i==0?1.:2.));k+=max(ln(q.x,.35),ln(q.y,.35))*(i==0?1.-f:f);}net+=vec3(.17,.50,.95)*k*.55*smoothstep(.004,.05,abs(r.y))*smoothstep(0.,.03,A)*(1.-smoothstep(.16,.40,A))*(1.+3.*exp(-A*A*1500.));}
  vec3 fo=clay(uClay*(pic?vec3(.40,.47,.58):vec3(1.)),n,N,ao);c=mix(pic?mix(bg,net,step(0.,A)):net,fo,smoothstep(.09,.19,a));c=mix(c,li,smoothstep(.27,.37,a));c=mix(c,co,smoothstep(.38,.50,a));}
 else{float k=smoothstep(.12,.34,a);c=mix(c,li*.9,k);c=mix(c,co,smoothstep(.36,.50,a));}
 if(uCloud>0.){vec4 kc=texture(uCl,uv);float kl=dot(kc.rgb,vec3(.3,.59,.11))/max(kc.a,.05),q=smoothstep(.10,.6,kc.a),B=Q-(.55+.42*mkNo(r*9.)+.25*(1.-kc.a));vec3 e=vec3(.3,.59,.11);vec2 t=uP.zw*2.5;float gx=dot(texture(uCl,uv+vec2(t.x,0.)).rgb-texture(uCl,uv-vec2(t.x,0.)).rgb,e),gy=dot(texture(uCl,uv+vec2(0.,t.y)).rgb-texture(uCl,uv-vec2(0.,t.y)).rgb,e);vec3 m=normalize(vec3(-gx*3.,-gy*3.,.35));
  vec3 cn=mix(c,vec3(.010,.022,.050)+vec3(.05,.12,.24)*(.15+.85*max(dot(m,normalize(vec3(-.35,.75,.55))),0.))*(.4+.6*kl),.85)+vec3(.42,.72,1.)*(ln(pow(clamp(kl,0.,9.),.6)*uCloud,.35)*.36+ln(kc.a*6.,.35)*.4),cf=vec3(.55,.56,.60)*(.30+.55*max(dot(m,normalize(vec3(-.35,.75,.55))),0.)+.28*smoothstep(0.,1.2,kl)),cc=mix(cn,cf,smoothstep(.09,.19,B));cc=mix(cc,li,smoothstep(.27,.37,B));cc=mix(cc,co,smoothstep(.38,.5,B));c=mix(c,cc,q*smoothstep(0.,.05,B)*(1.-step(.5,Q-1.2)));A=mix(A,min(A,B),step(.5,q));a=mix(a,min(a,B),step(.5,q));}
 // the light of the front falls on what is there already, and on the dust around it
 float near=exp(-max(A,0.)*7.)*step(0.,A);c+=c*vec3(.35,.62,1.)*near*.9*(1.-smoothstep(.3,.6,A));
 float kf=smoothstep(.50,.62,a);c+=soft(texture(uW0,uv).rgb*1.15)*(1.-kf);
 c=mix(c,fi,kf);
 if(uQS<2.){vec4 s=texture(uG2,uv);if(s.w>0.&&(d<=0.||s.w<d*1.02||pic)){float B=Q-(s.z-8.);vec3 n=unp(s.xy),k1=texture(uC1,uv).rgb,f1=texture(uF1,uv).rgb;float hl=dot(k1,vec3(.3,.59,.11));vec3 x=mix(c,vec3(.02,.05,.10),.75*smoothstep(0.,.05,B))+vec3(.02,.06,.12)*max(dot(n,-v),0.);x=mix(x,clay(vec3(.80,.80,.82),n,mat3(uMkW)*n,vec2(1.)),smoothstep(.09,.19,B));x=mix(x,vec3(hl),smoothstep(.27,.37,B));x=mix(x,k1,smoothstep(.38,.5,B));x=mix(x,f1,smoothstep(.5,.62,B));c=mix(c,x,smoothstep(0.,.02,B));}}
 // she: finished, before a world that is still being made
 float ha=texture(uHA,uv).a;vec3 hc=texture(uHT,uv).rgb;if(uHerOn>0.){if(hg.w<=0.)ha=0.;else{float B=uQH-(hg.z-8.)+grain;vec3 n=unp(hg.xy),fo=clay(vec3(.86,.80,.75),n,mat3(uMkW)*n,vec2(1.));float rim=1.-max(dot(n,-v),0.);vec3 x=mix(c,vec3(.10,.064,.045)*(1.-.5*rim),.55*smoothstep(-.02,.06,B))+vec3(.42,.27,.15)*rim*rim*smoothstep(-.02,.05,B);float hl=dot(hc,vec3(.3,.59,.11));x=mix(x,fo,smoothstep(.09,.19,B));x=mix(x,vec3(hl),smoothstep(.27,.37,B));x=mix(x,hc,smoothstep(.38,.5,B));hc=x;ha=1.;kf*=smoothstep(.5,.6,B);}c=mix(c,hc,ha*(1.-kf));}
 else c=mix(c,hc,ha*(1.-kf));
 c+=soft(texture(uW1,uv).rgb*1.15);float Ro=no>.5?R*.78+.45*exp(-abs(r.y)*9.):R;if(uLoose>0.)Ro=mix(Ro,.25+.75*mkNo(r*3.5)+.15*mkNo(r*17.),uLoose);if(uHerIn>.5&&ha>.5)Ro+=100.;o=vec4(c,Ro);/* near the horizon the sky comes loose together with the ground */}`;
// the older world over the younger one: where its loosening front has passed, one sees through
MK.FSO=MK.GL+`in vec2 uv;out vec4 o;uniform sampler2D uA,uB;uniform vec4 uU;/* front, how much of the glow is left, how much the older picture of her counts */void main(){vec4 a=texture(uA,uv),b=texture(uB,uv);if(b.a>50.){o=vec4(mix(a.rgb,b.rgb,uU.z),1.);return;}float x=b.a-uU.x,k=smoothstep(-.10,.10,x),w=max(-x,0.);vec3 gh=b.rgb*exp(-w*2.6)*.62*uU.y;/* what has come loose glows on for a while */vec3 c=mix(1.-(1.-min(a.rgb,1.))*(1.-min(gh,1.)),b.rgb*(1.+.35*exp(-max(x,0.)*14.)),k);o=vec4(c,1.);}`;
MK.FSPT=MK.SOFT+`in vec2 uv;out vec4 o;uniform sampler2D uC,uP,uH;uniform float uMask;void main(){vec4 p=texture(uP,uv);float h=clamp(texture(uH,uv).a,0.,1.)*uMask;p*=1.-h;vec3 c=texture(uC,uv).rgb;vec3 g=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*.5236;g+=texture(uP,uv+vec2(cos(a)*.5625,sin(a))*(i%2==0?.006:.014)).rgb;}g*=(1.-h)/12.;c=pow(max(c,0.),vec3(2.2))*(1.-p.a*.85)+min(soft(p.rgb*1.5),vec3(.85))+min(g,vec3(.6))*.55;o=vec4(pow(c,vec3(1./2.2)),1.);}`;
MK.scene=(out)=>{MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);const S=MK.S,P=MK.pr,uP=MK.uP,cw=MK.cam.w,L=M.dir(M.invRigid([...cw]),V.norm(S.lamp||[-.45,.8,.35]));MK.AO.bind();fsq(P.a,{uD:MK.D0.tex[0],uP,uL:L});MK.AB.bind();fsq(P.b,{uD:MK.D0.tex[0],uA:MK.AO.tex[0],uP});
 MK.OUT.bind();fsq(P.c,{...MK.R,uD:MK.D0.tex[0],uH:MK.D1.tex[0],uA:MK.AB.tex[0],uW0:MK.W0.tex[0],uW1:MK.W1.tex[0],uC:MK.CO.tex[0],uF:MK.FI.tex[0],uHT:MK.HT.tex[0],uHA:MK.FC.tex[0],uCl:MK.gotC?MK.CL.tex[0]:POST.black,uCloud:MK.gotC?S.cloud||0:0,uP,uL:L,uClay:S.clay||[.66,.65,.64],uGrid:S.grid||0,uLoose:S.loose||0,uHerIn:MK.herOut?0:1,uHerOn:MK.herOn?1:0,uQS:MK.star?MK.QS:9,uG2:MK.D2.tex[0],uC1:MK.C1.tex[0],uF1:MK.F1.tex[0],uQH:MK.QH});MK.put(out,MK.OUT.tex[0]);MK.busy--;};
MK.dust=(io,mask)=>{MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);MK.pr.pt||=new Prog('mkpt',MK.FSPT);MK.OUT.bind();fsq(MK.pr.pt,{uC:io.tex[0],uP:MK.PT.tex[0],uH:MK.herOn?MK.D1.tex[0]:MK.FC.tex[0],uMask:mask});MK.put(io,MK.OUT.tex[0]);MK.busy--;};
// ---------- the plan: 1200 pictures, 96 beats a minute = 18.75 pictures a beat ----------
// v: the film's picture (V) at the scene's first picture, n: its length, d0 d1: where the front begins and ends, y0: height of the ground, cell: size of the patches (m), mode: 1 a town, 2 the sea, in: when the front runs, first: what comes before the rest, dust and grain: how many points and how large
MK.SC=[
 {v:20,n:150,d0:2.2,d1:260,cell:5,fly:.10,sink:1.2,rise:.006,y0:0,first:/^(tland|igr|pstone|plitter)$/,in:[0,88],ease:1.3,clay:[.50,.50,.48],swirl:.8,her:[-2,46]},
 {v:560,n:150,dust:2.5,d0:2.5,d1:1400,cell:16,fly:.10,sink:5,first:/^(tland|igr)$/},
 {v:790,n:150,d0:2.2,d1:110,cell:4,fly:.16,sink:1.5,first:/^(egnd|fgndv)$/,skyd:.35,quiet:/^(f0gnd|f0wod|f0hul|ehul|fwday)$/},
 {v:k=>k<0?2270+k*.1:k<70?2270+k*.45+k*k*.0008:2305.42+(k-70)*.562+Math.min(k-70,40)**2*.0052+Math.max(0,k-110)*.416,n:150,d0:2.2,d1:260,cell:9,mode:2,clay:[.30,.35,.41],y0:-3.3,rise:.021,loose:1,at:'end',in:[-46,88]},
 {v:3015,n:150,d0:3,d1:50000,cell:900,useZ:1,plane:0,grid:.25,cloud:14,also:'cvol',star:{re:/^plbody$/,hide:/^(plbody|plnear|pllamp|pltrail)$/,cell:6,k:[40,102]}},
 {v:3500,n:150,d0:5,d1:900,cell:26,mode:1,high:170,y0:0,first:/^(cgnd1|cslope0|csea1)$/,in:[-44,72],late:/^(chouf|cstr_cloth|cbird|ccat|life|gcrowd)$/},
 {v:4491,n:150,d0:2.2,d1:420,cell:7,y0:2,rise:.012,fly:.16,sink:1,useZ:1,grid:.25},
 {v:4795,n:75,clay:[.36,.40,.46],d0:4,d1:2500,cell:40,air:1,fly:.05,sink:4,in:[-32,34]},
 {v:k=>5270+k*.24,n:75,d0:2.2,d1:260,cell:5,fly:.10,sink:1.2,rise:.004,y0:0,first:/^(zland|zgr|zstone|zlitter)$/,in:[-32,22],her:[-24,12],cutHer:1}];
MK.vAt=(S,k)=>typeof S.v==='function'?S.v(k):S.v+k;
{let a=0;for(const s of MK.SC){s.a=a;a+=s.n;}MK.N=a;}
MK.OUTK=[-30,12];MK.TURN=17;
MK.one=(i,k,out)=>{const S=MK.SC[i],nx=MK.SC[i+1],pv=MK.SC[i-1],[a,b]=S.in||[-32,72],Q=mix(-.12,1.95,Math.pow(clamp((k-a)/(b-a),0,1),S.ease||1)),[c,d]=MK.OUTK,x=k-S.n,U=nx&&x>c?mix(-.12,1.75,Math.pow(clamp((x-c)/(d-c),0,1),1.15)):-9,h=S.her,QH=h?mix(-.35,1.45,clamp((k-h[0])/(h[1]-h[0]),0,1)):2,T=MK.TURN;
 // around the change both worlds see the same girl
 MK.mix=null;if(nx&&!nx.cutHer&&x>-T)MK.mix={o:MK.herAt(MK.vAt(nx,x)),w:sstep(-T,T,x)};else if(pv&&!S.cutHer&&k<T)MK.mix={o:MK.herAt(MK.vAt(pv,pv.n+k)),w:1-sstep(-T,T,k)};MK.herOut=!!(nx&&nx.cutHer);
 const v=MK.vAt(S,k),QS=S.star?mix(-.12,1.5,clamp((k-S.star.k[0])/(S.star.k[1]-S.star.k[0]),0,1)):9;if(Q>=1.95&&(!S.star||QS>=1.5)&&U<-8&&QH>=1.4&&!S.glint){MK.pass='';drawFlight(v,{target:out.fb});MK.U_=-9;return 0;}
 MK.film(v,S,Q,U,QH,QS);MK.scene(out);MK.U_=U;return 1;};
MK.sceneOf=m=>{let i=0;while(i<MK.SC.length-1&&m>=MK.SC[i].a+MK.SC[i].n)i++;return i;};
MK.draw1=m=>{const i=MK.sceneOf(m),S=MK.SC[i],k=m-S.a,x=k-S.n,[c,d]=MK.OUTK;let j=-1,o=-1;/* j: the younger world, o: the older */if(i<MK.SC.length-1&&x>c){o=i;j=i+1;}else if(i>0&&k<d){o=i-1;j=i;}const A=MK.A,B=MK.B;let R=A;
 if(j<0){if(MK.one(i,k,A))MK.dust(A,1);}else{const kj=m-MK.SC[j].a,ko=m-MK.SC[o].a;if(MK.one(j,kj,A))MK.dust(A,1);MK.one(o,ko,B);const U=MK.U_;MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);const T=MK.T_||=new RT(OW,OH);T.bind();fsq(MK.pr.o,{uA:A.tex[0],uB:B.tex[0],uU:[U,1-sstep(-8,d-1,m-MK.SC[j].a),1-sstep(-20,d-2,m-MK.SC[j].a),0]});MK.busy--;MK.dust(T,.93);R=T;}
 MK.busy++;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,OW,OH);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(MK.copy,{uC:R.tex[0]});MK.busy--;gl.finish();};
