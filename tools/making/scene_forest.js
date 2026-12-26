// the forest: every tree grows along its own centre lines (trunk, boughs, twigs), its leaf cards unfold out of the boughs, a gust goes through; then clay, bark, green, and at last the light of the sun between the trunks.
// Only what stands in this file belongs to this scene: the twins of the trees (fwday, owday) get one more step here, which is off (uMkF = 0) in every other scene.
{const Q0=/^(egnd|f0gnd|f0wod|f0hul|ehul|ewod|ecur|fwglow|owglow|dwglow)$/,T=x=>clamp(x,0,1),ON=()=>MK.S&&MK.S.name==='forest';
// she flies slowly while the trees grow, so that one sees them grow, and gathers speed again in the finished wood
const V=k=>k<48?801+k*.30:801+14.4+(k-48)*.30+.0042*(k-48)**2;
MK.def.forest={v:V,clay:[.50,.48,.45],d0:2.6,d1:95,cell:4,span:.50,piece:.10,fly:.10,sink:1.2,y0:-60,first:/^(fgndv|tland)$/,order:[[/^dwday$/,.06],[/^(vgr|vtr)$/,.12]],skyd:.35,dust:.8,swirl:.25,quiet:Q0,
 line:k=>mix(-.12,1.95,T((k+16)/59)),sim:k=>mix(-.12,1.95,T((k-11)/35)),in:[13,65],ease:1.12};
// ---- the twins of the trees
MK.fo||={one:MK.one,scene:MK.scene,two:MK.two,vals:MK.vals,net:MK.net,vsx:MK.VSX,nets:new Map(),k:0};const F=MK.fo,TREE=/^(fwday|owday)$/;F.nets.clear();F.wind=F.ray=null;
// the way of growing: up the trunk, then out along the bough
const GROW=`uniform vec4 uMkF,uMkF2;out float mkXt,mkDm;`,XT=fw=>`{float z=max(aP0.y,0.)*.40+smoothstep(.012,.05,length(aP0.xz))*.20+length(aP0.xz)*.85;float g=smoothstep(2.,13.,aT.w);mkXt=uMkF.x*z/(1.+.60*z)*mix(.30,1.,g);mkDm=uMkF.x>0.?mix(2.2,.50,smoothstep(.015,.045,length(aP0.xz)))*mix(.28,1.,g):1.;}`;
const vs=(s,pt,fw)=>{s=s.replace('layout(location=0)in vec4 aP;','layout(location=0)in vec4 aP0;'+(fw?'layout(location=8)in vec3 aMid;':'')+'vec4 aP;'+GROW);
 s=s.replace('void main(){mkVM();vec4 c=gl_Position;',`void main(){vec3 wm=vec3(0.);${fw&&!pt?'if(uMkF.x>0.){aP=vec4(aMid,aP0.w);mkVM();vec4 q=gl_Position;wm=(uMkW*vec4(q.xy*uMkM.xy,-q.w,1.)).xyz;}':''}aP=aP0;mkVM();${XT(fw)}vec4 c=gl_Position;`).replace('float r=mkRad(w,id),','float r=mkRad(w,id)+mkXt,');
 if(!pt)s=s.replace('vec3 p=w;float d=c.w;',`vec3 p=w;float d=c.w;if(uMkF.x>0.){float u=smoothstep(.02,.34,A);u=u*(1.+.22*sin(u*3.1416));${fw?'p=mix(wm,p,u);':''}
 // the gust: it runs through the wood from the left to the right, each bough gives way, springs back and comes to rest
 vec3 e=w-uMkW[3].xyz;float dz=max(-dot(e,uMkW[2].xyz),1.),x=clamp(dot(e,uMkW[0].xyz)/(dz*uMkM.x),-1.4,1.4),of=length(aP0.xz)*aT.w,sw=0.;for(int i=0;i<2;i++){float h=uMkF[1+i]-x*.42-.5;if(h>0.)sw+=smoothstep(0.,.22,h)*exp(-h*1.5)*(.75+.6*cos(h*8.5));}
 sw*=1.-smoothstep(.16,.44,uMkR.x-r);float hi=clamp(aP0.y,0.,1.);p+=(uMkW[0].xyz*(.13*of+.030*hi*hi*aT.w)-vec3(0.,.035*of,0.)+uMkW[2].xyz*-.05*of)*sw${fw?';p+=(w-wm)*.55*sin(dot(wm,vec3(1.9,2.3,1.7))+uMkF.w*1.35)*sw':''};}`).replace('if(k>0.||uMkP.z>.5)','if(k>0.||uMkP.z>.5||uMkF.x>0.)');
 return s;};
const fsx=s=>s.replace('flat in float mkI;','flat in float mkI;in float mkXt,mkDm;').replace(/mkRad\(mkQ,mkI\)/g,'(mkRad(mkQ,mkI)+mkXt)').replace('n.xy,-7.,7.),r+8.,','n.xy,-7.,7.),r-.5*mkXt+8.,').replace('A=uMkR.x-R0','A=uMkR.x-R0+.5*mkXt').replace('*uMkC.a*on;','*uMkC.a*on*mkDm;');
MK.two=(P,k)=>{if(P.name==='fwday'&&!FIRWOOD.S.k[0].mid)mids();if(!TREE.test(P.name)||P.mk&&P.mk[k]!==undefined)return F.two(P,k);const g=MK.FSG,w=MK.FSW;MK.VSX=(s,pt)=>vs(F.vsx(s,pt),pt,P.name==='fwday');MK.FSG=fsx(g);MK.FSW=fsx(w);try{return F.two(P,k);}finally{MK.VSX=F.vsx;MK.FSG=g;MK.FSW=w;}};
MK.vals=(q,P,...a)=>{F.vals(q,P,...a);if(!TREE.test(P.name))return;const on=ON(),k=F.k;MK.set0.call(q,'uMkF',on?[1,(k-13)/17,(k-30)/17,k]:[0,0,0,0]);if(on)MK.set0.call(q,'uMkP',[0,0,0,0]);};
// ---- the nets of the trees: the centre line of every bough, the outline of its card with a few ribs, and of trunks and limbs a few lines along and the rings
const read=(g,l)=>{const b=g.getVertexAttrib(l,g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),k=g.getParameter(g.ARRAY_BUFFER_BINDING);g.bindBuffer(g.ARRAY_BUFFER,b);const D=new Float32Array(g.getBufferParameter(g.ARRAY_BUFFER,g.BUFFER_SIZE)/4);g.getBufferSubData(g.ARRAY_BUFFER,0,D);g.bindBuffer(g.ARRAY_BUFFER,k);return D;};
// the middle of every card, as one more number for each corner
const mids=()=>{for(const m of FIRWOOD.S.k){if(m.mid)continue;const g=gl,va=g.getParameter(g.VERTEX_ARRAY_BINDING),ab=g.getParameter(g.ARRAY_BUFFER_BINDING);g.bindVertexArray(m.vao);const D=read(g,0),S=15,n=D.length/S,O=new Float32Array(n*3),kd=m.kd=new Uint8Array(n),set=(i,j)=>{for(let c=0;c<3;c++)O[i*3+c]=D[j*S+c];};
  for(let i=0;i<n;){const f=(D[i*S+12]*12)%1;if(D[i*S+14]>.5){set(i,i);kd[i++]=9;}else if(Math.abs(f-.06)<.004&&!(i+2<n&&Math.abs((D[(i+1)*S+12]*12)%1-.5)<.004)){set(i,i);set(i+1,i);kd[i]=4;kd[i+1]=5;i+=2;}else{for(let c=0;c<3;c++){set(i+c,i+1);kd[i+c]=c+1;}i+=3;}}
  m.D=D;m.mid=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,m.mid);g.bufferData(g.ARRAY_BUFFER,O,g.STATIC_DRAW);g.enableVertexAttribArray(8);g.vertexAttribPointer(8,3,g.FLOAT,false,0,0);g.bindVertexArray(va);g.bindBuffer(g.ARRAY_BUFFER,ab);}};
MK.net=(g,fn,a,m,n,P,vao,her)=>{if(!ON()||!TREE.test(P.name))return F.net(g,fn,a,m,n,P,vao,her);const key=n;let M_=F.nets.get(vao);if(!M_)F.nets.set(vao,M_=new Map());if(M_.has(key))return M_.get(key);
 const I=new Uint32Array(n);g.getBufferSubData(g.ELEMENT_ARRAY_BUFFER,0,I);const L=[];
 if(P.name==='fwday'){const q=FIRWOOD.S.k.find(q=>q.vao===vao),kd=q.kd,D=q.D;for(let t=0;t<n;t+=3){const i=I[t],j=I[t+1],l=I[t+2];/* the first triangle of a square is [a, next, beside] */
   if(kd[i]===9){const N=l-i;if(N!==1)continue;const k=Math.round(D[i*15+12]*(j-i-1));if(k%3===0)L.push(i,j);}
   else if(kd[i]===1&&j===i+3){L.push(i+1,i+4);const c=(i*7919)%10;if(c<6){L.push(i,j,i+2,i+5);if(c<4)L.push(i,i+4,i+4,i+2);}}
   else if(kd[i]===4&&(i*7919)%10<4&&j===i+2)L.push(i+1,j,i+1,i+3);}}
 else{const D=read(g,0),S=OLDWOOD.NV;for(let t=0;t<n;t+=3){const i=I[t],j=I[t+1],l=I[t+2];if(j!==i+1||l<=j)continue;const s=l-i-1;let k=0;while(k<s&&D[(i-k)*S+12]>1e-6)k++;if(k%Math.max(1,Math.round(s/(s>12?8:3)))===0)L.push(i,l);if(s>=12)L.push(i,j);}}
 const b=g.createBuffer(),ks=g.getParameter(g.ELEMENT_ARRAY_BUFFER_BINDING);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(L),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ks);const o={b,n:L.length,cell:.8,nt:9999};M_.set(key,o);return o;};
// ---- the wind: lines of flow, some of them with a loop, each with a bright head and a long tail
const VSW=()=>`#version 300 es
precision highp float;precision highp int;`+MK.GL+`uniform vec4 uP;uniform float uKk;out vec4 vC;out float vD;out vec2 vS;
vec3 way(float i,float t,out float d){float a=mkH(vec3(i,3.,1.)),b=mkH(vec3(i,7.,2.)),c=mkH(vec3(i,1.,9.)),e=mkH(vec3(i,8.,5.));d=4.5*pow(9.,a);float hw=d*uMkM.x,hh=d*uMkM.y,x=(t*2.-1.)*1.25*hw,y=(b*1.75-.80)*hh;y+=hh*(.22*sin(t*4.6+c*6.3)+.09*sin(t*11.+e*6.3));float z=d*(1.+.18*sin(t*4.+a*20.));
 if(e>.66){float q=.30+.4*c,f=6.2832*smoothstep(q-.13,q+.13,t),r=hh*(.13+.12*b);x+=r*sin(f);y+=r*(1.-cos(f));}return uMkW[3].xyz+uMkW[0].xyz*x+uMkW[1].xyz*y-uMkW[2].xyz*z;}
vec4 clip(vec3 w){vec3 v=transpose(mat3(uMkW))*(w-uMkW[3].xyz);return vec4(v.xy/uMkM.xy,0.,-v.z);}
void main(){int v=gl_VertexID,s=v/6;const int N=150;float i=float(s/N),g=float(s%N);int c=v%6;float e=(c==1||c==2||c==4)?1.:0.,sd=(c==2||c==4||c==5)?1.:-1.;float t=(g+e)/float(N),d,q;vec3 a=way(i,t,d),b=way(i,t+.004,q);vec4 A=clip(a),B=clip(b);vec2 k=(B.xy/B.w-A.xy/A.w)/uP.zw;k/=max(length(k),1e-5);
 float g2=step(.5,mkH(vec3(i,2.,6.))),h=(uKk-(g2>.5?28.:11.)-8.*mkH(vec3(i,5.,5.)))/17.,x=h-t,w=mix(1.45,.7,smoothstep(5.,40.,d))*(1.+1.2*exp(-x*x*700.));
 vC=vec4(vec3(.55,.86,1.),smoothstep(0.,.02,x)*(1.-smoothstep(.02,.62,x))*smoothstep(0.,.08,t)*smoothstep(1.,.86,t)*mix(1.,.45,smoothstep(5.,40.,d))*(1.+2.*exp(-x*x*500.)));vD=A.w;vS=vec2(sd,w);A.xy+=vec2(-k.y,k.x)*sd*(w+1.)*uP.zw*A.w;gl_Position=vC.a<=0.?vec4(3.,3.,3.,1.):A;}`;
const FSWI=`in vec4 vC;in float vD;in vec2 vS;uniform sampler2D uG;uniform vec4 uP;uniform float uF;out vec4 o;void main(){float g=texture(uG,gl_FragCoord.xy*uP.zw*.5).w,l=smoothstep(1.,.35,abs(vS.x));o=vec4(vC.rgb*vC.a*l*(g>0.&&vD>g?.10:1.)*uF,0.);}`;
MK.scene=out=>{if(ON()&&F.k>10&&F.k<56){MK.busy++;const p=F.wind||=new Prog('mkwind',FSWI,VSW()),R=MK.W0;MK.W0.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);p.use({...MK.R,uP:[0,0,1/R.w,1/R.h],uKk:F.k,uF:.95*(1-sstep(34,48,F.k)),uG:MK.D0.tex[0]});gl.bindVertexArray(MK.qv);MK.own.drawArrays.call(gl,gl.TRIANGLES,0,44*150*6);gl.bindVertexArray(null);gl.disable(gl.BLEND);MK.W0.resolve();MK.busy--;}return F.scene(out);};
// ---- the light: the sun between the crowns, looked up in the film's own map of the sun along every line of sight, and dust that shines where the sun reaches it
const G_=()=>`uniform vec4 uMkM;uniform mat4 uMkW;uniform vec3 uOf;`+FIRWOOD.LIGHT;
const FSR=()=>G_()+`in vec2 uv;out vec4 o;uniform sampler2D uG;void main(){vec3 v=vec3((uv*2.-1.)*uMkM.xy,-1.);float g=texture(uG,uv).w,m=min(g>0.?g:60.,46.),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 r=mat3(uMkW)*v,E=uMkW[3].xyz-uOf;float s=0.,w=0.;const int N=36;for(int i=0;i<N;i++){float t=(float(i)+j)/float(N),d=2.+(m-2.)*t;if(d>m)break;vec3 p=E+r*d;float k=sunSee(p,.05);s+=k*exp(-d*.030)*(m-2.)/float(N);}o=vec4(s/18.);}`;
const FSQB=`in vec2 uv;out vec4 o;uniform sampler2D uR,uH;uniform vec2 uE;uniform float uA;void main(){float s=0.,w=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){float k=exp(-float(i*i+j*j)*.16);s+=texture(uR,uv+vec2(i,j)*uE).r*k;w+=k;}s/=w;s=smoothstep(.12,1.05,s);s*=s*1.4;o=vec4(vec3(1.,.88,.56)*s*uA*(1.-.85*texture(uH,uv).a),1.);}`;
const VSM=()=>`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2DShadow;`+G_()+`uniform sampler2D uG;uniform float uKk,uA,uPx;out vec4 vC;float hs(float n){return fract(sin(n*91.345+3.7)*47453.5453);}
void main(){float n=float(gl_VertexID);vec3 c=vec3(16.,10.,16.),b=vec3(hs(n),hs(n+.31),hs(n+.67))*c,E=uMkW[3].xyz;b+=vec3(sin(uKk*.05+n),sin(uKk*.04+n*1.7)-.012*uKk,cos(uKk*.045+n*2.3))*.22;vec3 f=E-uMkW[2].xyz*8.5,p=b+floor((f-b)/c+.5)*c;vec3 v=transpose(mat3(uMkW))*(p-E);gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;vC=vec4(0.);float d=-v.z;if(d<1.2)return;vec2 q=v.xy/uMkM.xy/d;if(max(abs(q.x),abs(q.y))>1.)return;float g=textureLod(uG,q*.5+.5,0.).w;if(g>0.&&g<d)return;vec3 s=abs(p-f)/c*2.;float e=1.-smoothstep(.8,1.,max(s.x,max(s.y,s.z))),k=sunSee(p-uOf,.05);
 gl_Position=vec4(q,0.,1.);float z=uPx*(1.8+3.4*hs(n+.9)*hs(n+.9))*clamp(5./d,.5,1.8);gl_PointSize=max(z,1.);vC=vec4(vec3(1.,.93,.70)*uA*k*e*(.35+.65*hs(n+.5)),1.);}`;
const FSMO='in vec4 vC;uniform sampler2D uH;uniform vec2 uI;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vec4(vC.rgb*(1.-r)*(1.-texture(uH,gl_FragCoord.xy*uI).a),1.);}';
MK.one=(i,k,out)=>{const S=MK.SC[i];if(S.name!=='forest')return F.one(i,k,out);F.k=k;
 const li=sstep(38,54,k)*(1-sstep(62,80,k));S.glint=li>0&&k<82;S.quiet=k<80?Q0:/^f0/;/* it comes loose in soft patches, not by distance: the wood behind the door has lengths of its own and would tear off along its edge */S.loose=k<80?0:1;const r=F.one(i,k,out);if(li<=0||!FIRWOOD.S.day||!FIRWOOD.S.day.mv)return r;
 MK.busy++;const p=F.ray||={r:new Prog('mkray',FSR()),b:new Prog('mkrayb',FSQB),m:new Prog('mkmote',FSMO,VSM()),t:new RT(W>>1,H>>1)},U={...FIRWOOD.light(),uOf:FIRWOOD.S.day.mv.uOf||[0,0,0],uMkW:MK.cam.w,uMkM:[1/MK.cam.Fx,1/MK.cam.F,0,0],uG:MK.D0.tex[0],uH:MK.FC.tex[0]};
 gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);p.t.bind();fsq(p.r,U);out.bind();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE_MINUS_DST_COLOR,gl.ONE);fsq(p.b,{uR:p.t.tex[0],uH:MK.FC.tex[0],uE:[1.3/p.t.w,1.3/p.t.h],uA:.52*li});
 p.m.use({...U,uKk:k,uA:1.5*li,uPx:OH/720,uI:[1/OW,1/OH]});gl.bindVertexArray(MK.qv);MK.own.drawArrays.call(gl,gl.POINTS,0,2600);gl.bindVertexArray(null);gl.disable(gl.BLEND);MK.busy--;return r;};
}
