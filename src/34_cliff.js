// ---------- cliff shot: over the edge and down the spur (frames 409-692) ----------
// World frame matches 11_dive_path.js: sea at y=0, x right, n = -z "north". Coast, spur, crag, rocks and grassland are grids made by
// tools/bake_cliff.py (smooth base + displacement, assets/D_geo.bin.gz); their pictures carry the path-traced sun and sky light.
function cliffGeo(){const buf=ASSET['D_geo.bin'];if(!buf)throw new Error('missing asset D_geo.bin');const hl=new DataView(buf).getUint32(0,true),hs=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),b=new Uint8Array(buf,4+hl),R={maps:{}};let o=0;const pl=c=>{const a=b.subarray(o,o+c);o+=c;return a;};
 const undo=(a,w,h)=>{const r=new Uint8Array(w*h);for(let j=0,i=0;j<h;j++){let q=0;for(let u=0;u<w;u++,i++)r[i]=q=(q+a[i])&255;}return r;};
 const wt=(m,n)=>{const r=[],c=k=>clamp(k,0,n-1);for(let j=0;j<m;j++){const x=j/(m-1)*(n-1),i=min(floor(x),n-2),t=x-i;r.push([[c(i-1),c(i),c(i+1),c(i+2)],[-.5*t+t*t-.5*t**3,1-2.5*t*t+1.5*t**3,.5*t+2*t*t-1.5*t**3,-.5*t*t+.5*t**3]]);}return r;};
 for(const h of hs){if(h.map){R.maps[h.map]={...h,a:undo(pl(h.w*h.h),h.w,h.h),b:undo(pl(h.w*h.h),h.w,h.h)};continue;}
  const[gx,gy]=h.g,[bx,by]=h.b,nb=bx*by,n=gx*gy,B=new Float32Array(nb*3);for(let k=0;k<3;k++){const a=pl(nb),c=pl(nb);for(let j=0,i=0;j<by;j++){let q=0;for(let u=0;u<bx;u++,i++){const z=a[i]|c[i]<<8;q=(q+((z>>1)^-(z&1)))&65535;B[i*3+k]=h.lo[k]+q/65535*(h.hi[k]-h.lo[k]);}}}
  const dd=undo(pl(n),gx,gy),mk=h.mask?undo(pl(n),gx,gy):null,wu=wt(gx,bx),wv=wt(gy,by),T=new Float32Array(gy*bx*3),P=new Float32Array(n*3),N=new Float32Array(n*3);
  for(let j=0;j<gy;j++){const[c,w]=wv[j];for(let u=0;u<bx*3;u++){let s=0;for(let q=0;q<4;q++)s+=B[c[q]*bx*3+u]*w[q];T[j*bx*3+u]=s;}for(let i=0;i<gx;i++){const[d,e]=wu[i];for(let k=0;k<3;k++){let s=0;for(let q=0;q<4;q++)s+=T[(j*bx+d[q])*3+k]*e[q];P[(j*gx+i)*3+k]=s;}}}
  const v=new Float32Array(n*12),[u0,v0,u1,v1]=h.uv||[0,0,1,1];
  for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const k=j*gx+i,a=(j*gx+min(i+1,gx-1))*3,c=(j*gx+max(i-1,0))*3,d=(min(j+1,gy-1)*gx+i)*3,e=(max(j-1,0)*gx+i)*3,du=[P[a]-P[c],P[a+1]-P[c+1],P[a+2]-P[c+2]],dv=[P[d]-P[e],P[d+1]-P[e+1],P[d+2]-P[e+2]],m=V.norm(V.cross(du,dv)),q=((dd[k]<<24>>24)/127)*h.d;N.set(m,k*3);
   v.set([P[k*3]+m[0]*q,P[k*3+1]+m[1]*q,P[k*3+2]+m[2]*q,m[0],m[1],m[2],mix(u0,u1,i/(gx-1)),mix(v0,v1,j/(gy-1)),i/(gx-1),j/(gy-1),0,0],k*12);}
  const ix=[];for(let j=0;j<gy-1;j++)for(let i=0;i<gx-1;i++){const a=j*gx+i,b=a+1,c=a+gx,d=c+1;if(mk&&!(mk[a]&&mk[b]&&mk[c]&&mk[d]))continue;(i+j)&1?ix.push(a,b,c,b,d,c):ix.push(a,b,d,a,d,c);}R[h.n]={v,ix,gx,gy};}
 return R;}
const SUN_D=V.norm([-.207,.743,-.636]);// sun of this shot, measured on the glitter patch and the shadows
// One rock from the grass on top to the sea. Above s=534 the baked ridge would run on straight into the air; here its upper end is bent over a crest and lies down on the crag (cap),
// which is drawn a little smaller about the camera of frame 486, so that both meet: one solid shape that never changes while she flies over it
const CREST={k:.8,f:486,tilt:6,head:8,L:[[500,10,11],[508,11,16],[514,13,21.5],[520,17,24.4],[526,21,24.7],[534,17,17]],R:[[500,2,1.5],[508,3.2,2.8],[514,5.6,4.8],[520,7.6,6.5],[526,9.5,9],[534,13.5,13.5]]};
const crest=(()=>{let T=null;const D=57.29578;return s=>{if(!T){T=[];const e=ridgeFrame(534),t1=Math.asin(-e.v[1])*D,h1=Math.atan2(-e.v[0],-e.v[2])*D;let p=e.p,o=null;for(let i=0;i<=340;i++){const u=sstep(508,534,534-i*.1),t=mix(CREST.tilt,t1,u)/D,h=mix(CREST.head,h1,u)/D,v=[-sin(h)*cos(t),-sin(t),-cos(h)*cos(t)];if(o)p=V.mad(p,V.add(v,o),-.064);o=v;T.push([p,v]);}}
 const x=clamp((534-s)*10,0,339.999),i=floor(x),a=T[i],b=T[i+1],p=V.mix(a[0],b[0],x-i),v=V.norm(V.mix(a[1],b[1],x-i)),sd=V.norm([-v[2],0,v[0]]);return{p,v,sd,n:V.cross(sd,v)};};})();
// places every point of the spur: s and t stay its address for paint and grain; the right side near s=600 becomes a plateau that ends in flat plates behind a gap
// (aE: how far a point lies below eye height per metre to the side, distance to the plateau's edge; above s=534 the depth below the ridge)
function spurShape(a){const n=a.length/12,o=new Float32Array(n*14),hs=i=>{const x=sin(i*127.1+3.7)*43758.5453;return x-floor(x);},jag=x=>{const i=floor(x),u=x-i;return hs(i)*(1-u)+hs(i+1)*u;},lin=(p,q,x)=>clamp((x-p)/(q-p),0,1),tab=(E,s,c)=>{let j=0;while(j<E.length-2&&s>E[j+1][0])j++;return mix(E[j][c],E[j+1][c],lin(E[j][0],E[j+1][0],s));},EA=[[584,8.2],[588,9.2],[593,10.6],[599,9.6],[602,7.8],[604,7.5],[612,8]],fr=new Map();
 for(let i=0;i<n;i++){const k=i*12,m=i*14,s=a[k+10],t=a[k+11];for(let q=0;q<12;q++)o[m+q]=a[k+q];o[m+12]=o[m+13]=-9;if(s>=534&&s<584||s>614)continue;let F=fr.get(s);if(!F){F=ridgeFrame(s);if(s<534)F.c=crest(s);fr.set(s,F);}
  const d=V.sub([a[k],a[k+1],a[k+2]],F.p),h=V.dot(d,F.n);
  if(s<534){const c=F.c,E=t<0?CREST.L:CREST.R,x=t*tab(E,s,1)/tab(E,s,2),l=V.dot(d,F.v),N=[a[k+3],a[k+4],a[k+5]],nv=V.dot(N,F.v),nt=V.dot(N,F.sd),nh=V.dot(N,F.n);for(let q=0;q<3;q++){o[m+q]=c.p[q]+c.sd[q]*x+c.n[q]*h+c.v[q]*l;o[m+3+q]=c.sd[q]*nt+c.n[q]*nh+c.v[q]*nv;}o[m+12]=-h;continue;}
  const e=tab(EA,s,1)+(jag(s*.9)-.5)*1.4,rise=3.7*lin(588.5,598.5,s)*(1-lin(601.5,603.5,s))*lin(1.8,6.2,t),HA=t<e?rise-.4*lin(e-2,e,t):rise-.4-(t-e)*9;
  const q=t-(3+(jag(s*1.3+9)-.5)*.45),T=(t>4)+(t>5.2)+(t>7.2),sf=602.3-.5*T+(jag(T*3.7+2)-.5)*1.2+(jag(t*.55+4)-.5)*.9,top=[2.95,3.45,3.8,4.15][T]+.1*(jag(s*.8+T*5)-.5)+.02*(t-3);let sl=q<0?-2.6:q<.4?mix(-2.6,top,q/.4):top;if(t>8.6)sl-=(t-8.6)*2.4+max(0,t-14)*7;
  const b=mix(h,max(h,min(HA,.25)),lin(593,595,s)*(1-lin(600.5,602,s))),cr=mix(b,sl,lin(2.75,3.05,t)),HB=mix(cr,min(h,HA),lin(0,.5,s-sf)),out=1-lin(610,614,s),dA=max(lin(584,590,s)*lin(1.6,2.4,t)*out*(HA-h),-120-h),dB=max(lin(.9,1.5,t)*out*(HB-h),-120-h),D=mix(dA,dB,sstep(592,597.5,s));
  for(let c=0;c<3;c++)o[m+c]+=F.n[c]*D;o[m+12]=(3.7-h-D)/max(t,1);o[m+13]=t-e;}
 return o;}
const VS_SHEET=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aT;layout(location=3)in vec2 aS;layout(location=4)in vec2 aE;uniform mat4 uVP;uniform float uMr,uFc,uJx;uniform int uKind;out vec3 vP,vN;out vec4 vT;out vec2 vS,vE;
`+G_FACE_VS+`float mh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float mv(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vP=aP;
// the faces stand out bed by bed; the top edge of the cliff and the top of the spur stay where they are
if(uFc>0.&&uFc<1.5&&uJx<=0.){float w=uFc>1.2?0.:uKind==1?smoothstep(3.,9.,abs(aS.y))*smoothstep(570.,545.,aS.x):1.-smoothstep(.80,.97,aS.y);
 vec2 h=aN.xz/max(length(aN.xz),1e-3);w*=uKind==1||uFc>1.2?smoothstep(.65,.92,length(aN.xz)):smoothstep(.15,.6,length(aN.xz));if(w>0.&&uKind==0)vP.xz+=h*w*faceOut(aP);
 // the sea side of the spur: not a ruled column but buttresses, bays and broken ledges
 if(uKind==1){float r=smoothstep(2.5,7.,aS.y)*smoothstep(575.,550.,aS.x);if(r>0.){vP+=r*(vec3(fv(aP*.13),fv(aP*.21+17.),fv(aP*.13+31.))-.5)*vec3(9.,2.,6.);vP.x+=r*(faceOut(aP*1.6+40.)*.8+(fv(aP*.55+3.)-.5)*2.2);}}}
// the one flight: the low rocks of the gully are broken up into ledges and teeth (moved by their place only, so the sheets stay closed)
if(uMr>0.){float up=smoothstep(.3,5.,aP.y);vec3 d=vec3(mv(aP*.23),mv(aP*.23+17.),mv(aP*.23+31.))-.5,e=vec3(mv(aP*.71+5.),mv(aP*.71+23.),mv(aP*.71+41.))-.5;vP+=uMr*up*(d*vec3(3.4,4.6,3.4)+e*1.3);}
vN=aN;vT=aT;vS=aS;vE=aE;gl_Position=uVP*vec4(vP,1.);}`;
// The dive and the long coast share these planes of warm limestone and
// reflected blue. Project down the strata on walls and across the turf
// above. Both sizes of chips disappear gradually below a few pixels.
const G_CLIFF_DAB=`
vec3 chalkPaint(vec3 c,vec3 p,vec3 N,float px){
 vec3 n=normalize(N+vec3(0.,.0001,0.));
 float turf=smoothstep(.025,.21,(c.g-max(c.r,c.b))/max(.02,c.g));
 vec2 q=vec2(.82*p.x+.57*p.z+.26*p.y,p.y-.13*p.x+.08*p.z);
 float mass=n2(q*vec2(.067,.095)+3.7);
 float scale=n2((q+4.*mass)*vec2(.33,.18)-7.);
 float chip=n2((q+vec2(.63,-.29)*scale)*vec2(1.1,.74));
 float broken=mass*.42+scale*.58+(chip-.5)*.25*(1.-smoothstep(.08,.43,px));
 float plane=smoothstep(.35,.415,broken)+smoothstep(.56,.625,broken)-1.;
 float edge=smoothstep(.62,.73,chip+.16*mass)*(1.-smoothstep(.05,.38,px));
 float angle=smoothstep(.025,.46,n.y+.33*n.x-.16*n.z+.23*plane);
 vec3 wash=mix(vec3(.86,.95,1.09),vec3(1.13,1.06,.91),angle);
 vec3 stone=wash*(1.+.20*plane+.095*edge);
 vec3 grass=mix(vec3(.85,.92,1.05),vec3(1.28,1.15,.91),smoothstep(.38,.63,broken));
 return c*mix(vec3(1.),mix(stone,grass,turf),1.-smoothstep(.36,1.8,px));
}
`;
const FS_SHEET=G_NOISE+G_D+G_CAM+G_LVSUN+G_CLIFF_DAB+`uniform vec3 uSun0;
`+G_CLIFFX.replace(/uSun/g,'uSun0')+`in vec3 vP,vN;in vec4 vT;in vec2 vS,vE;uniform sampler2D uTex,uDet;uniform int uKind;uniform vec3 uFogC,uFogL,uGain;uniform float uFogD,uJy,uMy,uMr,uFc;uniform vec3 uSunD;uniform vec4 uShd,uLk;uniform float uJr,uJg,uWet;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
`+G_FACE_FS+`void main(){float own=uJx>0.?(uKind==1?smoothstep(543.,557.,vS.x+6.*(n3(vP*.21)-.5)):0.):1.,my=uMy*own;vec3 p=vP;float ds=length(p-uEye);if(p.y<-1.5)discard;
 float px=max(max(fwidth(p.x),fwidth(p.z)),fwidth(p.y))+1e-4;vec2 jit=uJy*(vec2(n2(p.xz*2.3+p.y*1.7),n2(p.zx*2.3-p.y*1.9+7.))-.5+.5*(vec2(n2(p.xz*6.1),n2(p.zx*6.1+3.))-.5))*fwidth(vT.xy)*min(.9/px,60.);
 vec3 t=texture(uTex,vT.xy+jit).rgb*255.;
 if(uKind==1){float w=smoothstep(588.5,591.5,vS.x)*(1.-smoothstep(603.,605.5,vS.x))*smoothstep(1.1,1.8,vS.y);if(w>0.){float sx=vS.x,ty=vS.y,k=vE.x,qy=log2(max(ty-2.1,.3))*1.7+.55*fbm2(vec2(sx*.30,ty*.45)+20.,2);float a1=fbm2(vec2(sx*.20,qy*2.3)+5.,4),a2=fbm2(vec2(sx*.5,qy*7.)+9.,2),a3=fbm2(vec2(sx*.45,ty*.9)+3.,3);
  // the pale plateau with grass along its edge
  vec3 ca=mix(vec3(160.,132.,100.),vec3(208.,183.,148.),smoothstep(.26,.58,a1))*mix(.90,1.06,smoothstep(.25,.6,a2))*mix(.86,1.06,smoothstep(.30,.60,a3));ca=mix(ca,mix(vec3(58.,70.,16.),vec3(128.,130.,44.),smoothstep(.25,.6,a2)),.9*smoothstep(-3.2,-1.7,vE.y+3.*(a3-.45)));ca*=mix(1.,.28,smoothstep(.1,1.4,vE.y))*mix(1.,.78,smoothstep(593.5,597.,sx));
  // the plates: k is how far a point lies below eye height per metre to the side, so everything drawn along k runs as a long streak towards the camera; black below, gaps with straight edges between the plates
  float b1=fbm2(vec2(sx*.17,k*13.)+5.,4),b2=fbm2(vec2(sx*.5,k*44.)+9.,2),b3=fbm2(vec2(sx*.40,k*5.)+3.,3),gp=0.;
  for(int j=0;j<3;j++){float x=sx*(.36+.08*float(j))+float(j)*7.3,i=floor(x),m=mix(h12(ivec2(int(i),j+40)),h12(ivec2(int(i)+1,j+40)),x-i),d=k-(j==0?.02:j==1?.13:.27)-.05*(m-.5),wd=max(0.,m-.3)*(.03+.022*float(j));gp=max(gp,(1.-smoothstep(wd*.4,wd+.010,abs(d)))*step(.002,wd));}
  vec3 cb=mix(vec3(62.,51.,41.),vec3(192.,168.,138.),smoothstep(.30,.60,b1))*mix(.70,1.12,smoothstep(.25,.6,b2))*(1.-.32*smoothstep(.04,.12,k)*(1.-smoothstep(.22,.30,k)));cb=mix(cb,vec3(70.,84.,20.),.6*smoothstep(.52,.62,b3)*smoothstep(.1,.16,k));cb=mix(cb,mix(vec3(4.,7.,10.),vec3(46.,48.,52.)*(.5+b1),uJg),max(gp*.85,smoothstep(.40,.58,k+.20*(b3-.45))*smoothstep(593.,597.,sx))*(1.-.5*uJg));cb=mix(cb,mix(vec3(58.,72.,16.),vec3(122.,130.,42.),smoothstep(.25,.6,a2)),.85*smoothstep(-1.6,-.2,ty-8.6+3.*(a3-.45)));cb=mix(ca,cb,smoothstep(2.8,3.1,ty));
  {float dm=max(gp,smoothstep(.40,.58,k+.20*(b3-.45))*smoothstep(593.,597.,sx))*smoothstep(2.8,3.1,ty)*my;if(dm>0.){
   // one flight: the dark under the plates is a cleft one can look into, its walls in beds that lose the light downwards
   float d1=fbm2(vec2(sx*1.1,k*55.)+17.,3),d2=fbm2(vec2(sx*.35,k*16.)+29.,3),dk=smoothstep(.75,.38,k);
   vec3 deep=mix(vec3(17.,21.,29.),vec3(98.,86.,72.),smoothstep(.40,.64,d1)*(.35+.65*dk))*(.70+.60*smoothstep(.34,.66,d2));cb=mix(cb,deep,dm);}}
  t=mix(t,mix(ca,cb,smoothstep(591.,595.5,vS.x)),w);}}
 if(uKind==1&&vS.x<534.){float w=smoothstep(3.,8.,vE.x)*smoothstep(534.,530.,vS.x);t=mix(t,vec3(74.,66.,58.)*(.35+1.2*smoothstep(.30,.64,fbm2(vec2((p.x+p.z)*.5,p.y*.16)+8.,4)))*mix(.8,1.1,smoothstep(.3,.6,fbm2(vec2((p.x-p.z)*.4,p.y*1.3)+2.,3))),w);} // the steep sides under the rim
 if(uJy>0.&&uKind==1){
  // journey: the right face of the ridge is slanted, warped beds instead of the square blocks
  float side=smoothstep(1.6,3.4,vE.x)*smoothstep(560.,540.,vS.x);if(side>0.){vec2 q=vec2((p.x+p.z)*.23+p.y*.09,p.y*.55-(p.x-p.z)*.07);q+=1.3*vec2(fbm2(q*.9+3.,3),fbm2(q*.9+11.,3));float a=fbm2(q*vec2(.8,1.9),4),b=fbm2(q*3.1+5.,3);t=mix(t,vec3(78.,71.,62.)*mix(.62,1.28,smoothstep(.28,.68,a))*mix(.86,1.12,smoothstep(.3,.65,b)),side);}
  // one grey-beige rock all the way down the ledge
 }
 // one flight, the dive: the ledge keeps the grey-beige it has higher up, and its grass stays green in the low sun
 if(my>0.&&uKind==1){float l=dot(t,vec3(.3,.6,.1)),gg=smoothstep(.10,.30,(t.g-t.b)/(t.g+1.))*smoothstep(-.09,.0,(t.g-t.r)/(t.g+1.));
  float warm=smoothstep(.02,.16,(t.r-t.g)/(t.r+1.))*(1.-gg);t=mix(t,l*vec3(1.10,.99,.86),.60*warm*my);t=mix(t,vec3(min(t.r,t.g*.70),t.g*.84,min(t.b,t.g*.42)),gg*my);}
 // journey: the high rock is one grey-beige all the way down the ledge, whichever sheet it belongs to
 if(uJy>0.){float l=dot(t,vec3(.3,.6,.1)),warm=smoothstep(.02,.16,(t.r-t.g)/(t.r+1.))*smoothstep(60.,90.,p.y)*smoothstep(160.,90.,ds);t=mix(t,l*vec3(1.07,.99,.90),.7*warm*uJy);}
 if(uLk.z>0.){float l=dot(t,vec3(.3,.6,.1)),n=fbm2(vec2((p.x*.6+p.z*.8)*.55+p.y*.5,(p.x*.8-p.z*.6)*1.5-p.y*1.3),4),n1=fbm2(p.xz*.23+7.,3);float up=smoothstep(-.12,.35,abs(normalize(vN).y));
  // low rocks at the foot of the spur: weed and stone in gold and dark brown, red where the sea wets them, black at the waterline
  vec3 w=mix(vec3(24.,19.,16.),mix(vec3(122.,85.,48.),vec3(100.,78.,62.),smoothstep(.40,.62,n1)),smoothstep(.32,.62,n)*(.30+.70*up))*(.55+l*.0060);float wet=smoothstep(1.7,.5,p.y+2.4*(n-.45));w=mix(w,vec3(112.,76.,66.)*(.30+1.2*n),wet*.7);w*=mix(.45,1.,smoothstep(-.1,.7,p.y+n-.4));w=min(w,vec3(150.));t=mix(t,w,uLk.z*smoothstep(-20.,-45.,p.x)*step(-230.,p.z));}
 if(uLk.w>0.){float l=dot(t,vec3(.3,.6,.1)),n=fbm2(vec2(p.x+p.z,p.y*1.6)*.5,4),lo=smoothstep(46.,24.,p.y+18.*(fbm2(vec2(p.x+p.z,p.y*.5)*.07+5.,3)-.45)),f=smoothstep(3.4,1.0,p.y+4.*(n-.45)),f2=smoothstep(15.,5.,p.y+9.*(n-.45));t=mix(t,min(l,95.)*vec3(.70,.98,1.20)*mix(.55,1.25,smoothstep(.32,.62,fbm2(vec2((p.x+p.z)*.55,p.y*.11)+3.,4))),uLk.w*.9*lo);t=mix(t,mix(vec3(7.,8.,8.),vec3(38.,38.,33.),smoothstep(.36,.68,n)),f2*uLk.w*.8);t=mix(t,mix(vec3(24.,20.,18.),vec3(106.,78.,64.),smoothstep(.32,.66,n)),f*uLk.w*.85);}
 // journey: the stacks are the same dark grey-blue stone as the cliffs, wet and dark at the foot, with surf round it
 if(uJr>0.){float l=dot(t,vec3(.3,.6,.1)),n=fbm2(vec2((p.x+p.z)*.45,p.y*.16)+3.,4),n2=fbm2(p.xz*.9+vec2(p.y*.4),3),gr=smoothstep(-.10,.08,(t.g-t.r)/(t.g+1.))*smoothstep(.24,.50,(t.g-t.b)/(t.g+1.));vec3 r=(22.+min(l,120.)*.55)*vec3(.82,.96,1.14)*mix(.62,1.35,smoothstep(.34,.64,n));r*=mix(.42,1.,smoothstep(.3,3.2,p.y+2.*(n2-.5)));r=mix(r,vec3(198.,214.,220.),smoothstep(1.5,.2,p.y+2.6*(n2-.5))*smoothstep(.36,.62,n2));t=mix(t,r,uJr*(1.-.6*gr));}
 // the one flight: the big rocks in the water are wet and dark up to where the swell reaches, weed in that band
 if(uWet>0.&&p.z<-380.&&p.z>-700.){float nq=fbm2(vec2(p.x+p.z,p.y*1.3)*.45+61.,4),y=p.y+2.6*(nq-.5),w=smoothstep(3.4,2.0,y);vec3 wt=mix(t*vec3(.34,.33,.34),vec3(44.,46.,22.)*(.6+.9*n2(vec2(p.x+p.z,p.y*2.)*2.1)),smoothstep(.46,.62,fbm2(vec2(p.x-p.z,p.y*2.)*.3+5.,3))*.8);t=mix(t,wt,w);
   t=mix(t,t*vec3(1.35,1.32,1.22),smoothstep(2.6,3.4,y)*smoothstep(4.4,3.6,y)*.6);
   float far=smoothstep(60.,220.,ds),run=max(.25+.9*pow(.5+.5*sin(uT*1.7+6.28*n2(p.xz*.07)),2.),ds*.0065*(.5+n2(p.xz*.19+uT*.3))),lc=fbm2(vec2((p.x+p.z)*1.1,p.y*2.2-uT*.9),4);t=mix(t,vec3(216.,228.,232.),smoothstep(run+.3,run-.25,p.y+1.6*(lc-.5))*mix(smoothstep(.35,.57,lc),.75+.25*smoothstep(.35,.6,lc),far));}
 // the one flight: rock and turf in metres over everything, what the sheet's picture knows of light and shadow kept only broadly (34g_cliff_top.js)
 if(uJx>0.){vec3 t0=t;float sh=1.;if(uJx<1.5){vec3 bl=textureLod(uTex,vT.xy,5.).rgb*255.;sh=clamp(.55+dot(bl,vec3(.3,.6,.1))/200.,.72,1.18);}t=cliffx(p,vN,ds,px,sh,uKind==1?.02:0.);t=mix(t,t0,own);}
 vec3 col=D(t.r,t.g,t.b)*(uJx>0.&&own<=0.?vec3(1.):mix(vec3(1.),uGain,smoothstep(75.,30.,ds)));
 if(ds<120.){float gm=smoothstep(-.10,.08,(t.g-t.r)/(t.g+1.))*smoothstep(.24,.50,(t.g-t.b)/(t.g+1.));vec3 w=pow(abs(normalize(vN)),vec3(6.));w/=w.x+w.y+w.z;vec2 d0,d1;
  if(uKind==1){vec2 q=vec2(vS.y,vS.x*1.36);d0=texture(uDet,q*.31).gb;d1=texture(uDet,q*.083+.37).gb;}
  else{d0=w.x*texture(uDet,p.zy*.31).gb+w.y*texture(uDet,p.xz*.31).gb+w.z*texture(uDet,p.xy*.31).gb;d1=w.x*texture(uDet,p.zy*.083+.37).gb+w.y*texture(uDet,p.xz*.083+.37).gb+w.z*texture(uDet,p.xy*.083+.37).gb;}
  d0=(d0-.5)*(uLk.x*own);d1=(d1-.5)*(uLk.x*own);float n0=smoothstep(34.,9.,ds),n1=smoothstep(120.,30.,ds),dk=uKind==1?0.:smoothstep(.10,.015,dot(col,vec3(.25,.65,.1)));float e=mix(d0.y*n0*1.5+d1.y*n1*.95,d0.x*n0*1.7+d1.x*n1*.9,gm);float hl=(1.-gm)*max(smoothstep(.18,.42,d0.y)*smoothstep(15.,6.,ds),.55*smoothstep(.17,.40,d1.y)*smoothstep(26.,10.,ds));col*=mix(max(.12,1.+e),exp(2.1*e),dk*(1.-gm));col+=hl*mix(col*.45+D(40.,36.,32.),D(98.,106.,114.),dk)*mix(1.,.75,dk);col*=mix(vec3(1.),1.+e*vec3(.10,.04,-.16),gm);}
 if(uLvW.w>0.)col*=mix(vec3(.52,.60,.74),vec3(1.05,1.04,1.02),lvSun(p.xz));   // the shadows of the clouds pass over turf and rock
 // her shadow keeps its place in the picture, as she flies along the slope; it moves with her, so it is not smeared
 float still=0.;if(uShd.w>0.){vec2 k=(gl_FragCoord.xy/uRes-uShd.xy)*vec2(uAsp,1.)/uShd.z;k.x-=.16*k.y;float bw=min(length((k-vec2(.05,.46))/vec2(.27,.30)),min(length((k-vec2(-.04,.02))/vec2(.40,.36)),length((k-vec2(.02,-.44))/vec2(.24,.40))));col=mix(col,D(25.,28.,33.),uShd.w*smoothstep(1.12,.92,bw));still=uShd.w*smoothstep(2.1,1.5,bw);}
 if(uJy>0.){
  float gm=smoothstep(-.10,.08,(t.g-t.r)/(t.g+1.))*smoothstep(.24,.50,(t.g-t.b)/(t.g+1.));vec3 nn=normalize(vN);float near=smoothstep(260.,90.,ds)*(1.-still);
  if(near>0.&&gm>.02){
   // cushions of grass: each tuft lit from the side of the sun and dark at its root, blades fanning from it; where they are too small to see, their mean
   vec2 q=p.xz*1.9+p.y*vec2(.9,-.7)+.6*vec2(n2(p.xz*1.3),n2(p.zx*1.3+5.)),i=floor(q),f=fract(q);float md=9.,id=0.;vec2 mr=vec2(0.);
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),r=o+vec2(h12(ivec2(i+o)),h12(ivec2(i+o)+37))-f;float d=dot(r,r);if(d<md){md=d;mr=r;id=h12(ivec2(i+o)+91);}}
   float d=sqrt(md),fa=smoothstep(.10,.36,px*1.9),tuft=smoothstep(.85,.05,d),side=dot(mr,normalize(vec2(.25,-.9)))*1.6;
   float bl=n2(vec2(atan(mr.y,mr.x)*7.+id*40.,d*2.5))-.5,fb=smoothstep(.015,.06,px);
   float sh=mix((.42+.95*tuft)*(1.+.55*side*tuft)*(1.+1.1*bl*(1.-fb))*(.8+.4*id),1.,fa);
   vec3 gc=col*sh;gc=mix(gc,gc*vec3(1.45,1.15,.55),step(.68,id)*tuft*(1.-fa));col=mix(col,gc,gm*near);
   // thrift in pink cushions
   float cl=uJx>0.?0.:smoothstep(.66,.76,n2(p.xz*.42+p.y*.2+13.));if(cl>0.){vec2 g=p.xz*9.+p.y*vec2(3.,-2.),k=floor(g),u=fract(g)-.5-(vec2(h12(ivec2(k)+5),h12(ivec2(k)+11))-.5)*.4;float ff=smoothstep(.18,.55,px*9.),dot_=mix(smoothstep(.27,.13,length(u))*step(.62,h12(ivec2(k)+3)),.06,ff)*smoothstep(90.,45.,ds)*(1.-uLk.w);
     col=mix(col,D(238.,186.,212.)*(.85+.3*h12(ivec2(k))),dot_*cl*gm*near*(1.-.6*ff));}
  }
  if(near>0.&&gm<.98){float rk=(1.-gm)*near;
   // beds with a lit lip and a shadow under it, cracks across them, lichen on what faces the sky
   float wv=p.y*2.6+2.2*n2(p.xz*.35)+.8*n2(p.xz*1.7),b=fract(wv),fy=smoothstep(.10,.35,px*2.6);
   col*=1.+rk*(1.-fy)*(1.-smoothstep(.45,.85,abs(nn.y)))*(.42*smoothstep(.16,.0,abs(b-.24))-.50*smoothstep(.14,.0,abs(b-.08)));
   vec2 c=vec2(p.x+p.z*.6,p.z*.8-p.x*.3+p.y*1.3)*.85+1.1*vec2(n2(p.xz*.8+2.),n2(p.zx*.8+9.));float cr=1.-abs(n2(c)*2.-1.),cr2=1.-abs(n2(c+vec2(.06,.09))*2.-1.),fc=smoothstep(.04,.14,px);
   col*=1.+rk*(1.-fc)*(.35*smoothstep(.90,.99,cr2)-.55*smoothstep(.90,.99,cr));
   float li=smoothstep(.66,.73,fbm2(p.xz*2.8+p.y*1.9+3.,4)),li2=smoothstep(.69,.75,fbm2(p.zx*4.6-p.y*3.+31.,4));vec3 lc=mix(D(188.,190.,170.),D(178.,146.,82.),step(.5,n2(p.xz*.21+4.)));
   col=mix(col,lc*(.75+.5*n2(p.xz*9.)*(1.-fc)+.25*fc),rk*(.40*li+.25*li2)*smoothstep(.45,.8,abs(nn.y))*(1.-uLk.w)*smoothstep(110.,50.,ds)*(1.-smoothstep(.2,.8,px*4.)));
  }
  // water running off the low rocks after a wave
  if(uJr>0.&&p.y<7.){float a=(p.x-p.z*.83)*1.6,k=floor(a),h=h12(ivec2(int(k),7)),u=fract(a)-.5+.25*(n2(vec2(p.y*1.4,k))-.5),ph=fract(uT*.16+h*7.),on=step(.55,h)*smoothstep(0.,.15,ph)*smoothstep(.95,.45,ph);
   float w=smoothstep(.20+.12*h,.03,abs(u))*smoothstep(2.5+4.*h,.5,p.y)*on*(1.-smoothstep(.25,.8,px*1.6));col=mix(col,D(214.,228.,232.),w*(.45+.55*n2(vec2(a*4.,p.y*2.2+uT*5.))));}
  col*=1.-.42*uJy*(1.-still)*smoothstep(.50,.68,fbm2(p.xz*.007+vec2(uT*.020,uT*.012)+5.,3));
 }
 // one flight: the gully rocks are the same layered, cracked, wet stone as the big cliff, lit in relief, mossy on top, foam round the foot
 if(uMr>0.){
  vec3 g=normalize(cross(dFdx(p),dFdy(p)));if(dot(g,uEye-p)<0.)g=-g;vec3 sn=normalize(vN);if(dot(sn,uEye-p)<0.)sn=-sn;
  vec3 q=p+1.6*vec3(n3(p*.21),n3(p*.21+9.),n3(p*.21+19.));
  float wv=q.y*.62+q.x*.10+.9*n3(q*.33),bi=floor(wv),b=fract(wv),bh=h12(ivec2(int(bi),91)),fb=smoothstep(.25,.7,px*.62);
  // relief: blocks, joints and grain; the slope is taken from the height at neighbouring places
  float e=max(.09,px);vec3 gr=vec3(0.);float H0=0.;
  for(int k=0;k<4;k++){vec3 o=k==1?vec3(e,0.,0.):k==2?vec3(0.,e,0.):k==3?vec3(0.,0.,e):vec3(0.),x=q+o;
   float c1=1.-abs(n3(x*vec3(.75,.35,.75))*2.-1.),c2=1.-abs(n3(x*vec3(1.9,.9,1.9)+4.)*2.-1.);
   float H=.55*n3(x*.55+2.)-.42*smoothstep(.80,.98,c1)-.20*smoothstep(.82,.98,c2)*(1.-smoothstep(.1,.35,px))+.11*n3(x*3.4)*(1.-smoothstep(.1,.3,px))+.30*smoothstep(.0,.22,fract(x.y*.62+x.x*.10+.9*n3(x*.33)))*(1.-fb);
   if(k==0)H0=H;else gr[k-1]=(H-H0)/e;}
  vec3 nb=normalize(mix(g,sn,.35));vec3 nn=normalize(nb-1.1*(gr-nb*dot(gr,nb)));
  float sun=max(0.,dot(nn,uSunD)),sky=.5+.5*nn.y;
  vec3 st=mix(vec3(46.,50.,56.),vec3(122.,112.,98.),smoothstep(.15,.85,bh*.7+.5*n3(q*.5+7.)-.1));
  st*=mix(1.,(1.+.34*smoothstep(.30,.0,abs(b-.80)))*(1.-.50*smoothstep(.16,.0,abs(b-.06))),1.-fb);
  st*=.80+.40*n3(q*1.7+11.);
  float cr=1.-abs(n3(q*vec3(.75,.35,.75))*2.-1.);st*=1.-.55*smoothstep(.88,.99,cr);
  vec3 c=D(st.r,st.g,st.b)*(vec3(.30,.40,.55)*(.55+.45*sky)+vec3(1.55,1.34,1.08)*sun);
  float li=smoothstep(.70,.80,n3(q*2.3+29.))*(1.-smoothstep(.15,.5,px));c=mix(c,D(150.,150.,128.)*(.3+.9*sun),li*.45);
  float mo=smoothstep(.48,.88,nn.y*.6+sn.y*.4+.55*(n3(p*.55+3.)-.5)+.2*(n3(p*1.9)-.5))*smoothstep(3.,7.,p.y);
  vec3 mc=mix(vec3(34.,52.,14.),vec3(102.,122.,38.),n3(p*2.6+8.)*.7+n3(p*7.)*.3*(1.-smoothstep(.05,.2,px)));c=mix(c,D(mc.r,mc.g,mc.b)*(.5*sky+1.1*sun+.15),mo);
  float wet=smoothstep(4.2,1.2,p.y+2.2*(n3(p*.5)-.5));c*=mix(1.,.45,wet);c+=wet*D(70.,100.,124.)*pow(max(0.,dot(reflect(normalize(p-uEye),nn),uSunD)),12.)*.9;
  float su=1.1*sin(uT*1.9+p.x*.35+p.z*.27),fy=p.y+1.5*(n3(vec3(p.xz*.8,uT*.7))-.5)+.6*(n3(vec3(p.xz*2.4,uT*1.3))-.5);
  float fo=smoothstep(1.45+.40*su,.40,fy)*smoothstep(.20,.55,n3(vec3(p.xz*1.7,uT*1.1))+.55*smoothstep(1.3,.1,fy));
  // close to the lens the surf is torn lace, not a white sheet
  float nr=smoothstep(45.,14.,ds),lace=smoothstep(.42,.72,n3(vec3(p.xz*3.1,uT*1.6))*.6+n3(vec3(p.xz*7.3,uT*2.1))*.4);fo*=mix(1.,.55*lace,nr);
  c=mix(c,D(222.,234.,236.),fo*.95);
  col=mix(col,c,uMr);}
 // one flight: the faces of the cliff, the flanks of the spur and the saddle are one rock
 if(uFc>0.){
  vec3 g=normalize(cross(dFdx(p),dFdy(p)));if(dot(g,uEye-p)<0.)g=-g;vec3 sn=normalize(vN);if(dot(sn,uEye-p)<0.)sn=-sn;
  float w=1.;
  if(uFc<1.5){float steep=smoothstep(.80,.50,abs(mix(g,sn,.5).y));
   w=uFc>1.2?steep:uKind==1?steep*smoothstep(2.5,6.,abs(vS.y))*smoothstep(568.,540.,vS.x):max(steep,1.-smoothstep(.80,.96,vS.y));}
  if(w>0.)col=mix(col,faceRock(p,g,sn,px,ds,uFc>1.8?1.:0.),w);}
 // one flight: detail on the ledge that lasts through the smear of the speed: broken beds, clefts, loose stones, lichen
 if(my>0.&&uKind==1&&ds<110.&&uFc<1.5){
  float gm=smoothstep(-.10,.08,(t.g-t.r)/(t.g+1.))*smoothstep(.20,.46,(t.g-t.b)/(t.g+1.)),w=my*smoothstep(110.,55.,ds),fa=smoothstep(.12,.45,px);
  vec3 q=p+.35*vec3(n3(p*.6),n3(p*.6+9.),n3(p*.6+19.));
  float e=max(.07,px),H0=0.,c0=0.;vec3 gr=vec3(0.);
  for(int k=0;k<4;k++){vec3 x=q+(k==1?vec3(e,0.,0.):k==2?vec3(0.,e,0.):k==3?vec3(0.,0.,e):vec3(0.));
   float c1=smoothstep(.91,.995,1.-abs(n3(x*vec3(1.9,1.0,.22))*2.-1.))*smoothstep(.48,.70,n3(x*1.7+51.)),H=.34*n3(x*1.6+2.)-.34*c1+.10*n3(x*4.1)*(1.-fa);
   if(k==0){H0=H;c0=c1;}else gr[k-1]=(H-H0)/e;}
  vec3 nb=normalize(vN);vec3 nn=normalize(nb-.65*(gr-nb*dot(gr,nb)));
  float li=clamp(1.+1.6*(dot(nn,uSunD)-dot(nb,uSunD)),.45,1.6);
  float c2=smoothstep(.91,.99,1.-abs(n3(q*vec3(3.4,2.4,.9)+31.)*2.-1.))*smoothstep(.4,.65,n3(q*2.+61.))*(1.-smoothstep(.08,.3,px));
  vec3 cc=col*li*(1.-.55*c0*(1.-.5*gm))*(1.-.45*c2)*(.80+.40*n3(q*vec3(2.2,2.2,.9)+13.))*(.88+.24*n3(q*.55+3.));
  // small stones, each with a lit side and a shadow
  vec2 sg=p.xz*1.35+p.y*vec2(.45,-.35),si=floor(sg),sf=fract(sg)-.5-(h22(ivec2(si))-.5)*.45;float hs=h12(ivec2(si)+77),rr=.10+.20*hs,on=step(.84,h12(ivec2(si)+31))*(1.-gm)*(1.-smoothstep(.10,.35,px*1.35));
  float sd=length(sf)+.22*(n3(p*5.3+71.)-.5),sm=smoothstep(rr,rr*.7,sd)*on,sh=smoothstep(rr*1.25,rr*.6,length(sf-vec2(-.09,.13)))*on*(1.-sm);
  cc*=1.-.38*sh;cc=mix(cc,cc*(1.+.75*dot(sf/rr,normalize(vec2(-.2,-.98))))*mix(.85,1.25,hs),sm);
  float lc=smoothstep(.62,.74,n3(q*2.3+41.))*smoothstep(.45,.7,n3(q*.6+5.))*(1.-gm);cc=mix(cc,cc*vec3(1.22,1.28,1.05)*(.85+.3*n3(q*6.)),.6*lc*(1.-fa)*smoothstep(.02,.09,dot(col,vec3(.25,.65,.1))));
  // grass: short tufts instead of an even felt
  float tf=n3(vec3(p.x*5.,p.y*2.,p.z*1.7))-.5;cc*=1.+gm*(1.-fa)*1.1*tf;
  col=mix(col,cc,w*(1.-still));}
 col=chalkPaint(col,p,vN,px);
 col=mix(col,mix(uFogL,uFogC,smoothstep(-.60,-.12,(p.y-uEye.y)/ds)),1.-exp(-pow(max(0.,ds-40.)*uFogD,1.6)));oC=vec4(col,1.);oV=vec4(velOf(p,vec3(0.))*(1.-still),ds,1.);}`;
// ---- sea: one period of a wind sea by inverse FFT (slopes, height, fold) used at three scales
function seaTile(N,L,wind,seed){const R=rng(seed),re=[new Float64Array(N*N),new Float64Array(N*N)],im=[new Float64Array(N*N),new Float64Array(N*N)],gs=()=>{const u=max(1e-9,R()),v=R();const r=sqrt(-2*Math.log(u));return[r*cos(6.2831853*v),r*sin(6.2831853*v)];},Lw=wind*wind/9.81;
 const h0=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const kx=(i<N/2?i:i-N)*6.2831853/L,kz=(j<N/2?j:j-N)*6.2831853/L,k2=kx*kx+kz*kz;if(k2<1e-9){h0.push([0,0]);gs();continue;}const k=sqrt(k2),c=kx/k,P=Math.exp(-1/(k2*Lw*Lw))/(k2*k2)*(.25+.75*c*c)*Math.exp(-k2*.0009),g=gs(),a=sqrt(P);h0.push([g[0]*a,g[1]*a]);}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,m=((N-j)%N)*N+(N-i)%N,kx=(i<N/2?i:i-N)*6.2831853/L,kz=(j<N/2?j:j-N)*6.2831853/L;const hr=h0[k][0]+h0[m][0],hi=h0[k][1]-h0[m][1];// h(k) hermitian ; slopes i*k*h ; packed as sx+i*sz and h+i*0
   const sxr=-kx*hi,sxi=kx*hr,szr=-kz*hi,szi=kz*hr;re[0][k]=sxr-szi;im[0][k]=sxi+szr;re[1][k]=hr;im[1][k]=hi;}
 const fft=(a,b,o,s)=>{for(let i=1,j=0;i<N;i++){let m=N>>1;for(;j&m;m>>=1)j^=m;j|=m;if(i<j){let t=a[o+i*s];a[o+i*s]=a[o+j*s];a[o+j*s]=t;t=b[o+i*s];b[o+i*s]=b[o+j*s];b[o+j*s]=t;}}
  for(let l=2;l<=N;l<<=1){const w=6.283185307179586/l,h=l>>1;for(let q=0;q<h;q++){const c=cos(w*q),d=sin(w*q);for(let i=q;i<N;i+=l){const x=o+i*s,y=o+(i+h)*s,r=a[y]*c-b[y]*d,m=a[y]*d+b[y]*c;a[y]=a[x]-r;b[y]=b[x]-m;a[x]+=r;b[x]+=m;}}}};
 for(const k of[0,1]){for(let j=0;j<N;j++)fft(re[k],im[k],j*N,1);for(let i=0;i<N;i++)fft(re[k],im[k],i,N);}
 let q=0,hq=0;for(let k=0;k<N*N;k++){q+=re[0][k]**2+im[0][k]**2;hq+=re[1][k]**2;}q=1/sqrt(q/(N*N));hq=1/sqrt(hq/(N*N));const d=new Float32Array(N*N*4);for(let k=0;k<N*N;k++)d.set([re[0][k]*q,im[0][k]*q,re[1][k]*hq,(re[0][k]**2+im[0][k]**2)*q*q],k*4);
 const t=tex2D(N,N,gl.RGBA16F,{mips:1,repeat:1});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.FLOAT,d);gl.generateMipmap(gl.TEXTURE_2D);return t;}
// one periodic tile drawn at start: R foam lace (rank, so a threshold gives the covered share), G grass blades, B rock grain
const FS_TILE=G_NOISE+`in vec2 uv;layout(location=0)out vec4 o;
float hw(ivec2 a,ivec2 P,int s){a=((a%P)+P)%P;return h12(a+ivec2(s*131,s*57));}
float pn(vec2 x,ivec2 P,int s){vec2 i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);ivec2 a=ivec2(i);return mix(mix(hw(a,P,s),hw(a+ivec2(1,0),P,s),f.x),mix(hw(a+ivec2(0,1),P,s),hw(a+ivec2(1,1),P,s),f.x),f.y);}
float pf(vec2 u,ivec2 P,int s,int n){float a=.5,r=0.;for(int i=0;i<n;i++){r+=a*pn(u*vec2(P),P,s+i);P*=2;a*=.5;}return r/(1.-2.*a);}
vec3 pv(vec2 u,ivec2 P,int s){vec2 x=u*vec2(P);ivec2 p=ivec2(floor(x));vec2 f=fract(x);float a=8.,b=8.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 q=p+ivec2(i,j);vec2 r=vec2(i,j)+vec2(hw(q,P,s),hw(q,P,s+9))-f;float d=dot(r,r);if(d<a){b=a;a=d;id=hw(q,P,s+5);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
vec2 curl(vec2 u,ivec2 P,int s,int n){float e=.004;float a=pf(u,P,s,n),b=pf(u+vec2(e,0.),P,s,n),c=pf(u+vec2(0.,e),P,s,n);return vec2(c-a,a-b)/e;}
void main(){vec2 u=uv;
 vec2 w=u+.016*curl(u,ivec2(3),1,2);w+=.0045*curl(w,ivec2(9),4,2);w+=.0012*curl(w,ivec2(26),7,2);
 vec3 a=pv(w,ivec2(9),20),b=pv(w+.31,ivec2(21),40),c=pv(w+.17,ivec2(52),60);float th=pf(w,ivec2(6),80,4),f=.40*exp(-(a.y-a.x)*4.5)+.34*exp(-(b.y-b.x)*3.6)+.18*exp(-(c.y-c.x)*3.)+.95*(th-.5)+.30*(pf(w,ivec2(40),84,3)-.5);
 // grass: blades of three lengths leaning with the tufts
 vec2 lean=vec2(pf(u,ivec2(5,4),100,3)-.5,0.)*.16;vec2 g=u+lean*sin(u.y*6.2832*2.+6.*pn(u*4.,ivec2(4),104));float g1=pn(g*vec2(150.,14.),ivec2(150,14),110),g2=pn((u-lean*.8+.013*(pn(u*24.,ivec2(24),111)-.5))*vec2(110.,18.),ivec2(110,18),112),g3=pn((u+lean*1.5)*vec2(70.,9.),ivec2(70,9),114);float gr=max(g1*1.0,max(g2*.95,g3*.85));vec3 tv=pv(u+.03*(vec2(pf(u,ivec2(9),120,3),pf(u,ivec2(9),124,3))-.5),ivec2(14,9),130);gr=gr*(.70+.55*tv.z)*mix(.62,1.12,smoothstep(.0,.55,tv.y-tv.x))+.28*(pf(u,ivec2(6),140,3)-.5);
 // rock: broken faces, hairline cracks, grain
 vec2 q=u+.030*(vec2(pf(u,ivec2(6),200,4),pf(u,ivec2(6),205,4))-.5);vec3 k=pv(q,ivec2(7,11),210),l=pv(q+.23,ivec2(19,27),230),m=pv(q+.07,ivec2(48,60),250);float rk=.42*k.z+.30*l.z+.16*m.z+.55*pf(u,ivec2(11,16),260,5);rk*=mix(.45,1.,smoothstep(.0,.10,k.y-k.x))*mix(.70,1.,smoothstep(.0,.13,l.y-l.x));rk+=.22*(hw(ivec2(u*512.),ivec2(512),270)-.5);
 o=vec4(f,gr,rk,1.);}`;
function detailTile(N){const rt=new RT(N,N,1,{fmt:gl.RGBA16F});rt.bind();gl.disable(gl.DEPTH_TEST);fsq(new Prog('tile',FS_TILE),{});const d=new Float32Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.FLOAT,d);const n=N*N,o=new Uint8Array(n*4),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],B=4096;
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){const v=d[i*4+k];if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v;}
 for(let k=0;k<3;k++){const h=new Float64Array(B+1),s=(B-1)/(hi[k]-lo[k]);for(let i=0;i<n;i++)h[floor((d[i*4+k]-lo[k])*s)+1]++;for(let i=0;i<B;i++)h[i+1]+=h[i];// foam: rank ; the others: soft normal spread about the middle
  let m=0,q=0;for(let i=0;i<n;i++){m+=d[i*4+k];}m/=n;for(let i=0;i<n;i++)q+=(d[i*4+k]-m)**2;q=sqrt(q/n);for(let i=0;i<n;i++){const v=d[i*4+k];o[i*4+k]=k?clamp(127.5+46*(v-m)/q,0,255):h[floor((v-lo[k])*s)]/n*255;}}
 for(let i=0;i<n;i++)o[i*4+3]=255;const t=tex2D(N,N,gl.RGBA8,{mips:1,repeat:1});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,o);gl.generateMipmap(gl.TEXTURE_2D);return t;}
// paint pass, run once per surface when the scene starts: opens the cracks, sets stone of different light side by side, adds the hollows, grass and bare rock of PAINT. uTm: place of every grid point (metres)
const FS_PAINT=G_NOISE+`in vec2 uv;uniform sampler2D uS,uTm;uniform vec4 uA[40],uB[40];uniform int uNK,uKind;uniform vec2 uGrid;uniform vec4 uG,uR;out vec4 o;const vec3 W=vec3(.3,.6,.1);
vec3 other(vec4 r,vec2 q){return textureLod(uS,r.xy+(abs(fract(q)*2.-1.)-.5)*2.*r.zw,0.).rgb*255.;}   // the same material from another place of the picture
void main(){vec2 q=textureLod(uTm,(uv*(uGrid-1.)+.5)/uGrid,0.).xy;vec3 t=textureLod(uS,uv,0.).rgb*255.,tm=textureLod(uS,uv,4.).rgb*255.;
 float gr=0.,ro=0.,fo=0.,dk=0.,lip=0.,mo=0.,cl=0.;vec2 w=q+(vec2(fbm2(q*.42,4),fbm2(q*.42+31.,4))-.47)*(uKind==1?9.:3.2);
 for(int i=0;i<uNK;i++){vec4 a=uA[i],b=uB[i];vec2 d=a.zw-a.xy;float u=clamp(dot(w-a.xy,d)/max(dot(d,d),1e-4),0.,1.),r=length(w-a.xy-d*u)/mix(b.x,b.y,u),m=smoothstep(1.18,.62,r);
  if(b.w<.5){dk=max(dk,m*b.z);lip=max(lip,smoothstep(1.,1.25,r)*smoothstep(2.1,1.3,r)*b.z);}else if(b.w<1.5)gr=max(gr,m);else if(b.w<2.5){ro=max(ro,m);fo=max(fo,m*step(1.1,b.z));}else{float z=smoothstep(1.25,.4,r+(fbm2(q*.6+3.,4)-.47)*(b.z>.95?1.5:2.6))*b.z;if(b.w<3.5)mo=max(mo,z);else cl=max(cl,z);}}
 float g0=smoothstep(-.10,.08,(t.g-t.r)/(t.g+1.))*smoothstep(.24,.50,(t.g-t.b)/(t.g+1.));
 if(ro>.01&&(g0>.1||fo>.01)){float m=smoothstep(.3,.6,ro+(fbm2(q*1.1,3)-.44)*.8);if(uKind==1)fo=m;else t=mix(t,other(uR,q*vec2(.030,.055)),m);tm=mix(tm,vec3(150.,128.,104.),ro);g0*=1.-ro;}
 if(gr>.01){float m=smoothstep(.35,.6,gr+(fbm2(q*1.3+5.,3)-.44)*.9)*(1.-g0);t=mix(t,uNK>=12&&uKind==0?mix(vec3(30.,52.,5.),vec3(92.,130.,20.),smoothstep(.25,.62,fbm2(vec2(q.x*.6,q.y*3.2)+33.,4))):other(uG,q*vec2(.030,.055)+.2),m);g0=max(g0,m);}
 float l=dot(t,W),lm=dot(tm,W);
 if(uKind==0){ // spur and crag
  float lw=dot(textureLod(uS,uv,6.).rgb*255.,W);vec3 rk=t*pow((l+6.)/(lm+6.),.60)*mix(1.,pow(122./max(lw,40.),.62),smoothstep(26.,60.,lw)*(1.-g0));float s=q.x/1.36,gy=uNK<12?.75:smoothstep(546.,572.,s);rk=mix(rk,dot(rk,W)*mix(vec3(1.17,.98,.67),vec3(1.09,.985,.79),gy),.78);
  float sl=fbm2(vec2(q.x*.085,q.y*.40)+11.,4),pt=fbm2(q*.17+4.,4),cr=ridge2(vec2(q.x*.052,w.y*.27)+7.,3),fi=fbm2(vec2(q.x*.5,q.y*2.6)+3.,3),f3=fbm2(vec2(q.x*.8,q.y*5.)+17.,2);
  rk*=mix(1.08,1.07,gy)*mix(mix(.88,.84,gy),1.14,smoothstep(.26,.48,sl))*mix(.86,1.12,smoothstep(.3,.6,fi))*mix(.86,1.12,smoothstep(.28,.62,f3));rk*=mix(vec3(1.),vec3(1.07,.96,.80),smoothstep(.46,.60,pt)*(1.-gy));rk*=1.-.72*smoothstep(.70,.82,cr);
  float hi=62.;if(uNK>=12){float pw=1.-smoothstep(517.,525.,s),pz=smoothstep(567.,573.,s)*(1.-smoothstep(596.,599.5,s)),cz=smoothstep(532.,537.,s)*(1.-smoothstep(556.,563.,s))*(1.-smoothstep(2.6,4.4,abs(q.y-.6))),st=fbm2(vec2(q.x*.20,q.y*3.)+41.,3),sf=fbm2(vec2(q.x*.45,q.y*8.)+51.,2);
   vec3 pc=mix(vec3(174.,144.,110.),vec3(198.,173.,141.),smoothstep(580.,588.,s))*mix(.84,1.08,smoothstep(.28,.60,st))*mix(.88,1.07,smoothstep(.25,.60,sf))*mix(.90,1.05,smoothstep(.3,.6,pt)),cc=vec3(186.,138.,90.)*mix(.70,1.12,smoothstep(.28,.60,st))*mix(.84,1.10,smoothstep(.25,.60,sf))*mix(vec3(.86,.82,.80),vec3(1.05),smoothstep(.32,.58,pt));
   rk=mix(rk,pc,.80*pz);
   vec3 pu=mix(vec3(176.,151.,126.),vec3(240.,216.,186.),smoothstep(.32,.58,fbm2(q*vec2(.30,.50)+71.,4)))*mix(.86,1.05,smoothstep(.28,.60,fbm2(q*vec2(.9,1.4)+31.,3)));rk=mix(rk,pu*mix(1.,clamp(dot(rk,W)/128.,.3,1.2),mix(.40,.75,smoothstep(507.,514.,s))),.85*pw);rk=mix(rk,cc,.72*cz);rk*=mix(1.,.74,smoothstep(593.,597.,s)*(1.-smoothstep(602.,605.,s)));dk*=1.-.2*pz;hi+=60.*pw;}rk*=1.+.22*lip*smoothstep(.35,.6,fi);{float L=dot(rk,W);rk*=(L<120.?L:120.+hi*(1.-exp((120.-L)/hi)))/max(L,1.);}
  t=mix(rk,t*mix(vec3(.90,.92,.84),vec3(.98,.90,1.02),uNK<12?0.:smoothstep(560.,590.,s))*mix(.82,1.18,smoothstep(.3,.6,fbm2(q*.35+20.,3)))*mix(.84,1.18,smoothstep(.3,.62,fbm2(vec2(q.x*.7,q.y*2.4)+27.,3)))*(1.+.10*lip),g0);}
 else{ // sea cliff
  vec3 c=mix(mix(t,max(t,textureLod(uS,uv,2.3).rgb*255.*.96),.8),textureLod(uS,uv,2.).rgb*255.*mix(.84,1.12,smoothstep(.28,.62,fbm2(q*vec2(.45,.6)+13.,4))),g0*.85);l=dot(c,W);c=mix(c,l*vec3(.92,1.02,1.10),.62*(1.-g0)*smoothstep(-.05,.10,(c.b-c.r)/(l+4.)));
  float f=fbm2(vec2(q.x*.050,q.y*.013)+3.,3),ch=smoothstep(.50,.66,fbm2(vec2(q.x*.26+q.y*.10,q.y*1.05-q.x*.10),3))*smoothstep(.42,.62,fbm2(q*.075+9.,3));
  c*=mix(1.,mix(.40,1.28,smoothstep(.30,.58,f)),1.-.6*g0);c+=ch*vec3(56.,60.,58.)*(.25+l*.009)*(1.-g0);c=mix(c,vec3(30.,35.,41.)*(.35+1.35*smoothstep(.36,.66,fbm2(vec2(q.x*.7,q.y*.10)+60.,4))),fo);
  c=mix(c,mix(vec3(50.,42.,34.),vec3(160.,130.,96.),smoothstep(.30,.60,fbm2(vec2(q.x*.8,q.y*.30)+q.y*.2,4))),cl*mix(.7,.92,smoothstep(.92,1.,cl))*(1.-g0*.5));
  {float L=dot(c,W);c=mix(c,mix(c,L*vec3(1.12,.98,.82),.7)*(105.+45.*(1.-exp((105.-L)/45.)))/L,smoothstep(85.,125.,L)*(1.-g0));}
  float ms=max(mo,.75*smoothstep(.55,.66,fbm2(vec2(q.x*.034,q.y*.075)+50.,4))*smoothstep(14.,40.,q.y))*(1.-g0*.6);float mv=fbm2(q*vec2(.6,.8),4);float mp=smoothstep(.92,1.,mo);c=mix(c,mix(mix(vec3(20.,32.,14.),vec3(62.,68.,26.),mp),mix(vec3(88.,108.,32.),mix(vec3(142.,126.,40.),vec3(134.,124.,54.),mp),smoothstep(.45,.6,fbm2(q*.11+70.,3)))*(1.+.2*mp),smoothstep(.22,.66,mv)),ms*.8);t=c;}
 t=mix(t,vec3(7.,9.,12.),clamp(dk,0.,1.)*.96);o=vec4(clamp(t,0.,255.)/255.,1.);}`;
const FOAM0=new Float32Array(96).map((v,i)=>i%4<2?1e6:1),NOTRAIL=new Float32Array(96);
const FS_DSEA=G_NOISE+G_SEA_PAINT+G_D+G_CAM+G_PANO+G_LIVE+G_LVSUN+G_LVMIR+G_JTR+`in vec2 uv;uniform sampler2D uFar,uNear,uWv,uDet;uniform vec4 uMF,uMN,uRF,uRN;uniform vec3 uSun,uFogC,uFogL;uniform float uFogD,uGlint,uDeep,uLow;uniform vec4 uFP[24],uSpk,uWk[18];uniform vec4 uWq;uniform float uNewC,uJy;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float land(vec2 xn,vec2 dr,float tn,float k){float r=0.;for(int i=1;i<=12;i++){float q=k*pow(1.42,float(i));vec2 s=(xn+dr*q-uMF.xy)/uMF.zw;if(min(s.x,s.y)<0.||max(s.x,s.y)>1.)break;float h=textureLod(uFar,s,clamp(log2(q*.11),0.,4.)).y*uRF.z;r=max(r,smoothstep(-.20,.26,h/q-tn)*smoothstep(.5,6.,h));}return r;}
void main(){vec3 d=camRay(uv);vec3 col=pano(d,1.2*uLow);if(uLvK.z>0.&&d.y>-.0006)col=lvAll(d);vec2 vel=velDir(d);float dep=.99999,lf=smoothstep(-.22,-.50,d.x/length(d.xz))*(1.-uLow)*(1.-uNewC); // lf: the far water to the left lies in the shade of the clouds
 if(d.y>-.001&&lf>0.){float az=atan(d.x,-d.z);col=mix(col,D(206.,220.,232.),lf*.75*smoothstep(.20,.01,d.y)*smoothstep(.30,.62,fbm2(vec2(az*5.,d.y*30.)+4.,4)+.10));}
 if(d.y<-.0006){float t=-uEye.y/d.y;vec3 p=uEye+d*t;vec2 xn=vec2(p.x,-p.z);
  // distance to the shore, height of the land
  vec2 uf=(xn-uMF.xy)/uMF.zw,un=(xn-uMN.xy)/uMN.zw;float inf=smoothstep(0.,.05,min(min(uf.x,uf.y),1.-max(uf.x,uf.y))),inn=smoothstep(0.,.05,min(min(un.x,un.y),1.-max(un.x,un.y)));float sd=mix(58.,textureLod(uFar,uf,0.).x*(uRF.y-uRF.x)+uRF.x,inf);if(inn>0.){float s2=textureLod(uNear,un,0.).x*(uRN.y-uRN.x)+uRN.x;sd=mix(sd,s2<11.5?s2:max(s2,sd),inn);}
  // slopes at four scales; what the mip levels average away returns as roughness
  vec4 a=texture(uWv,xn*.0052+uT*vec2(.004,.0025)),b=texture(uWv,R2*xn*.0191+uT*vec2(-.012,.009)),c=texture(uWv,(R2*R2*xn).yx*.0667+uT*vec2(.03,.022)),e=texture(uWv,xn.yx*.203+uT*vec2(-.05,.06));
  vec4 am=vec4(.018,.040,.066,.056);vec2 g=a.xy*am.x+(b.xy*R2)*am.y+((c.yx*R2)*R2)*am.z+e.yx*am.w;if(uJy>0.){float sw=smoothstep(1400.,200.,t);vec4 s0=texture(uWv,xn*.00161+uT*vec2(.0013,.0008)),s3=texture(uWv,R2*xn*.0041+uT*vec2(-.0022,.0019));g+=(s0.xy*.050+(s3.xy*R2)*.046)*sw*uJy;}   // the long swell
  float var=dot(am*am,vec4(a.w-dot(a.xy,a.xy),b.w-dot(b.xy,b.xy),c.w-dot(c.xy,c.xy),e.w-dot(e.xy,e.xy)))+.0011;
  vec3 n=normalize(vec3(-g.x,1.,g.y)),v=-d;float far=smoothstep(60.,900.,t),nv=max(.02,dot(n,v)),gz=smoothstep(mix(.46,.34,uLow),.13,nv),F=.018+.98*pow(1.-nv,5.)/(1.+mix(10.,2.6,gz)*sqrt(var));vec3 r=reflect(d,n);r.y=abs(r.y)+.05;r=normalize(r);vec3 sk=uLvK.z>0.?lvMirror(r,mix(.7,1.3,far)):pano(r,mix(4.2,5.6,far));
  float hit=land(xn,vec2(r.x,-r.z)/max(.05,length(r.xz)),r.y/max(.05,length(r.xz)),1.7);sk=mix(sk,D(10.,20.,28.),hit*.9);
  vec2 xj=xn+vec2(a.y,b.x)*1.1+3.2*(vec2(fbm2(xn*.11,3),fbm2(xn*.11+9.,3))-.45);float shd=textureLod(uFar,(xj-uMF.xy)/uMF.zw,0.).b*inf;shd=mix(shd,textureLod(uNear,(xj-uMN.xy)/uMN.zw,0.).b,inn);
  float big=fbm2(xn*vec2(.011,.008)+3.,4),mid=fbm2(R2*xn*vec2(.05,.02)+7.,3);vec3 body=mix(D(0.,37.,51.),D(0.,76.,93.),sat(.25+.75*(big-.25)+.30*(mid-.45)));body=mix(body,D(0.,66.,104.),uLow*.5);body*=mix(.72,1.,smoothstep(0.,7.,sd+4.*(mid-.5)))*mix(vec3(1.),vec3(.26,.30,.38),shd)*mix(1.,.74,uDeep*(1.-uLow))*(1.+1.6*dot(g,normalize(vec2(d.x,-d.z)+1e-4))*(1.-far));
  float sunk=uLvW.w>0.?lvSun(p.xz):1.;if(uLvW.w>0.){body*=mix(vec3(.62,.70,.80),vec3(1.22,1.16,1.08),sunk);sk*=mix(.90,1.05,sunk);}   // the clouds of the living sky throw their shadows on the water
  col=mix(body,sk*mix(mix(vec3(.55,.97,.95),vec3(.28,.52,.59),uLow),mix(vec3(1.,1.,.95),vec3(.72,.90,1.),uLow)*(1.-.22*uLow),gz),F);
  // One coast unit is two metres. The cliff clock starts 200 seconds
  // after the open-water one. Match the brush marks through the overlap.
  col=seaPaint(col,2.*p.xz,vec2(g.x,-g.y),uT+200.,4.*t/(uF*uRes.y*max(-d.y,.001)),(.20+.80*sunk)*(1.-shd),2.*t);
  // sun glitter
  {vec3 h=normalize(uSun+v);vec2 q=vec2(-h.x,h.z)/h.y-g;float P=exp(-dot(q,q)/var)/(3.1416*var),Fh=.02+.98*pow(max(1.-max(0.,dot(h,v)),0.),5.);col+=mix(.15,1.,sunk)*vec3(1.02,1.,.93)*min(3.,3.1416*Fh*P/(4.*max(.12,d.y*-1.)*pow(h.y,4.)))*uGlint*uSpk.w*mix(1.,.10+.90*smoothstep(34.,90.,t),min(uWq.w,1.)*smoothstep(16.,5.,uEye.y));/* low over the water it lies far ahead: under the eye it was one pale blot */
   // single wavelets that mirror the sun: a pebbled field of sparks
   float lb=uSpk.y>.004?1.5:0.;/* one flight: soft lights, no hard dots */vec4 s1=texture(uWv,(R2*xn)*.105+uT*vec2(.018,.026),lb-1.7),s2=texture(uWv,xn.yx*.227+uT*vec2(-.05,.04),lb-1.4);vec2 gq=vec2(-h.x,h.z)/h.y-a.xy*.03-s1.xy*uSpk.x-s2.xy*uSpk.x*.8;float sp=smoothstep(1.,.12,dot(gq,gq)/uSpk.y);col=mix(col,D(96.,166.,192.),.42*uLow*(1.-shd)*smoothstep(.95,2.,dot(s1.xy+.5*s2.xy,normalize(vec2(d.x,-d.z)+1e-4)))*smoothstep(420.,60.,t));col=mix(col,D(214.,222.,220.),min(1.,sp*uSpk.z*(1.-shd)*smoothstep(900.,300.,t)*smoothstep(8.,26.,t)*mix(1.,.6*smoothstep(34.,90.,t),min(uWq.w,1.)*smoothstep(16.,5.,uEye.y))));}
  if(uJy>0.){
   // clear water over the ground near the rocks
   float shal=smoothstep(16.,1.,sd)*step(-1.4,sd)*smoothstep(500.,120.,t);if(shal>0.){vec2 bq=xn+g*9.;float bed=fbm2(bq*.45,4),st=fbm2(R2*bq*1.3+11.,3),fz=smoothstep(60.,260.,t);
     vec3 bc=mix(D(4.,58.,66.),D(34.,158.,142.),smoothstep(.34,.66,mix(bed,.5,fz)));bc=mix(bc,D(10.,34.,30.),smoothstep(.52,.66,mix(st,.5,fz))*.8);col=mix(col,bc,uJy*.70*shal*(1.-min(1.,F*2.2))*(1.-shd*.55));}
   // light shining through the thin crests
   float cr=smoothstep(.35,1.7,b.z*.55+c.z*.45)*(1.-smoothstep(90.,320.,t));cr=mix(cr,.20,smoothstep(44.,12.,t));/* a whole crest would light up for a single picture under her */col+=uJy*D(0.,128.,112.)*cr*.55*(1.-shd)*(1.-min(1.,F*2.))*(.45+.55*max(0.,dot(normalize(d.xz),normalize(uSun.xz))));
  }
  // surf: lace of foam round the rocks and in the measured patches, turquoise where the water is stirred under it
  if(sd<34.&&t<900.){float fa=-9.,cy=0.;if(t<460.)for(int i=0;i<24;i++){float q=1.-length((xn-uFP[i].xy)/uFP[i].zw);fa=max(fa,q);cy=max(cy,step(uFP[i].z,0.)*smoothstep(-.3,.4,q));}
   float s0=fbm2(xn*.075+21.,3),pul=.5+.35*sin(uT*.9+xn.y*.19+xn.x*.13);float s1=fbm2(xn*.21+5.,3),fw=.08*smoothstep(90.,170.,t),sw=max(smoothstep(.36-fw,.60-fw,s0)*smoothstep(.27-fw,.54-fw,s1),(1.-uNewC)*smoothstep(1.,.45,length((xn-vec2(-81.,118.))/vec2(15.,11.)))*smoothstep(.26,.48,s1)),edge=(.55+4.9*sw)*(1.+.45*pul);float cov=max(sat(1.-max(sd,-.2)/edge)*(.56+.40*sw)*smoothstep(-.10,.26,sw),smoothstep(-.55,mix(.70,.90,uLow),fa)*mix(.88,.85,uLow))*smoothstep(-1.4,-.2,sd);
   float und=max(smoothstep(2.6,0.,sd/edge)*smoothstep(.02,.25,sw),smoothstep(-.60,.40,fa));
   if(und>.004){vec2 w=xn+.3*(vec2(n2(xn*.6+uT*.25),n2(xn*.6+7.-uT*.2))-.5);float f0=texture(uDet,w*.056).r,f1=texture(uDet,(R2*w).yx*.171).r,fv=f0*.62+f1*.38;fv=smoothstep(.12,.88,fv);if(uJy>0.){float f2=texture(uDet,(R2*w)*.47+uT*.011).r,f3=texture(uDet,w.yx*1.13).r;fv+=uJy*((f2-.5)*.55*smoothstep(150.,40.,t)+(f3-.5)*.3*smoothstep(60.,18.,t));}
    float th=1.-cov*1.02,fo=smoothstep(th-.10,th+.14,fv)*smoothstep(0.,.10,cov),thick=smoothstep(.0,.78,fv-th);vec3 fS=mix(mix(D(88.,156.,164.),D(204.,224.,226.),thick),mix(D(58.,136.,168.),D(120.,186.,208.),thick),cy);
    col=mix(col,D(24.,112.,128.),.34*smoothstep(7.,0.,sd+5.*(s1-.5))*(1.-shd)*smoothstep(-1.4,-.2,sd));col=mix(col,mix(mix(D(30.,126.,140.),D(8.,88.,116.),uLow),mix(D(16.,92.,106.),D(20.,96.,132.),cy),max(shd,cy)),und*(.25+.40*f1));vec3 fc=mix(mix(D(72.,158.,160.),D(176.,214.,214.),smoothstep(0.,.38,thick)),D(242.,244.,242.),smoothstep(.30,.95,thick));fc=mix(fc,fS,max(shd*.9,cy));col=mix(col,fc,fo*mix(.62,.96,thick)*(1.-.88*max(uJy,min(uWq.w,1.)*smoothstep(12.,5.,uEye.y))*smoothstep(46.,14.,t)*smoothstep(4.,12.,sd)));}}
  // thin foam lines drifting off the headlands
  {float l=fbm2(xn*.035,4);float ln=smoothstep(14.,46.,t)*mix(1.,smoothstep(.45,.80,texture(uDet,xn*.09).r),smoothstep(110.,40.,t))*smoothstep(.016,.0,abs(l-.47))*smoothstep(.46,.58,fbm2(xn*.05+40.,3))*smoothstep(.30,.55,fbm2(xn*.6,3));col=mix(col,D(196.,216.,224.),ln*mix(.85,.34,uLow)*smoothstep(600.,90.,t)*inf*smoothstep(110.,30.,sd));}
  // close above the water: flecks of foam and light on the crests, which the flight draws into streaks
  if(uWq.y>0.&&t<90.){float k0=texture(uDet,(R2*xn).yx*.043+.2,-1.).r,k1=texture(uDet,xn*.19,-1.).r,sm=texture(uWv,xn*.0191).z;float fl=smoothstep(.80,.97,k1)*smoothstep(.55,.92,k0)*smoothstep(-.6,1.2,sm);if(uJy>0.||uWq.w>0.){   // foam combed out by the wind into long broken threads instead of single flecks
     vec2 w=vec2(dot(xn,vec2(.82,.57)),dot(xn,vec2(-.57,.82)))+1.6*a.xy;float t0=texture(uDet,w*vec2(.012,.115)).r,t1=texture(uDet,w*vec2(.047,.41)+.3).r,t2=texture(uDet,w*vec2(.33,.71)).r;fl=mix(fl,.62*smoothstep(.60,.86,t0*.6+t1*.4)*smoothstep(.30,.75,t2)*smoothstep(.25,.7,k0),max(uJy,min(uWq.w,1.)));}
   col=mix(col,mix(D(120.,176.,196.),D(226.,236.,238.),k1),fl*uWq.y*.8*smoothstep(90.,24.,t)*smoothstep(1.4,5.,t)*(1.-.5*uJy*smoothstep(30.,8.,t))*(1.-.80*min(uWq.w,1.)*(1.-uJy)*smoothstep(10.,4.,uEye.y)*smoothstep(150.,70.,t))/* a single thread under the eye was one pale patch for two pictures */*(1.-.75*shd));}
  // under her: small ripples, dark and light, which the flight draws into even threads
  if(uJy>0.){float nq=uJy*smoothstep(60.,14.,t)*smoothstep(3.,9.,sd);if(nq>0.){vec2 w=vec2(dot(xn,vec2(.82,.57)),dot(xn,vec2(-.57,.82)));float q0=texture(uDet,xn*.41).r-.5,q1=texture(uDet,(R2*xn).yx*.83+.2).r-.5,q2=texture(uDet,w*vec2(.19,.93)).r;col*=1.+nq*(.75*q0+.65*q1);col=mix(col,D(168.,206.,218.),nq*.34*smoothstep(.62,.92,q2)*smoothstep(-.15,.3,q0));}}
  // the open sea in the wind: ripples in every wave, white caps with torn lace behind them, long threads
  if(uJy>0.&&uNewC>0.&&t<700.){float op=uNewC*smoothstep(26.,44.,sd)*smoothstep(700.,260.,t);if(op>0.){float hg=a.z*.40+b.z*.42+c.z*.22,r0=texture(uDet,xn*.115+uT*vec2(.004,-.003)).r-.5,r1=texture(uDet,(R2*xn).yx*.37).r-.5,l0=texture(uDet,R2*xn*.036).r,l1=texture(uDet,xn.yx*.102+.3).r,l2=texture(uDet,xn*.29+.7).r,la=l0*.5+l1*.32+l2*.18;
    vec2 wd=vec2(dot(xn,vec2(.82,.57)),dot(xn,vec2(-.57,.82)))+1.8*a.xy;float tr=texture(uDet,wd*vec2(.0075,.062)).r,nr=smoothstep(44.,12.,t);
    col*=1.+op*(r0*.75+r1*.55)*(1.-.5*F);float cf=smoothstep(.55,1.10,hg+.45*(mid-.45)+.3*(l0-.5))*smoothstep(.34,.62,la)*.9;cf=max(cf,smoothstep(.25,.85,hg+.5*(mid-.45))*smoothstep(.50,.70,la)*.5);cf=max(cf,smoothstep(.56,.78,tr)*smoothstep(.38,.62,l1*.6+l2*.4)*.55);cf=mix(cf,cf*.10+.30*smoothstep(.40,.80,l2*.55+r1*.6+.22),nr);
    col=mix(col,mix(D(120.,168.,184.),D(222.,232.,234.),smoothstep(.4,.75,la)),op*cf*smoothstep(.22,.55,l2*.55+r1+.30)*.72*(1.-.55*shd));}}
  // her wake: white water torn open behind the broom. uWk: places the end of the broom has passed (x, n, way flown there, strength), newest first
  if(uWq.x>0.){float bd=9.,ba=0.,bs=0.,sd2=0.,wd=1.,ws=uWk[0].w;for(int i=0;i<17;i++){vec4 A=uWk[i],B=uWk[i+1];if(A.w<=0.){if(uJy>0.&&B.w>0.);else if(uJy>0.)continue;else break;}vec2 e=B.xy-A.xy,r=xn-A.xy;float L=max(length(e),1e-4),u=dot(r,e)/(L*L);if(u<0.&&i>0)u=0.;if(u<0.)continue;u=min(u,1.);vec2 q=r-e*u;float age=uWk[0].z-mix(A.z,B.z,u),w=uWq.z*(.26+.045*age),dd=length(q)/w;if(dd<bd){bd=dd;ba=age;if(uJy>0.)ws=mix(A.w,B.w,u);bs=mix(A.z,B.z,u);sd2=sign(r.x*e.y-r.y*e.x)*dd;wd=w;}}
   // the one flight: broken foam in long strands; short lumps passed under the eye one by one and the trail pulsed, water shows through, and the older it is (towards the eye) the thinner it lies
   if(uWq.w>0.&&bd<4.){float y=sd2*wd,m0=mix(.5,fbm2(vec2(bs*0.05,y*.55)+3.,2),0.6),m1=mix(.5,fbm2(vec2(bs*0.14,y*1.5)+17.,3),0.6),m2=fbm2(xn*3.3+5.,3),k=exp(-ba/6.5),st=ws*smoothstep(0.,.5,ba),e=bd+2.6*(m0-.5)+1.9*(m1-.5),cv=smoothstep(2.1,.0,e)*mix(.30,1.,k),fo=smoothstep(.74-.42*cv,.94-.36*cv,m1*.55+m2*.45-0.08);
    col=mix(col,D(26.,122.,148.),.60*st*smoothstep(3.6,.4,bd+1.6*(m0-.5)));col=mix(col,D(150.,200.,213.),.42*st*cv);col=mix(col,mix(D(176.,210.,220.),D(236.,242.,243.),fo),st*fo*min(1.,cv*1.7)*mix(.62,.90,k));}
   else if(bd<4.){float n0=texture(uDet,vec2(bs*.035,sd2*.13+.3)).r,n1=texture(uDet,vec2(bs*.12,sd2*.35+.6)).r,ed=.62+.75*(n0-.35)+.4*(n1-.5),core=smoothstep(ed+.22,ed-.18,bd),fz=smoothstep(3.2,.7,bd)*smoothstep(.42,.86,n0*.55+n1*.45+.22*smoothstep(2.2,.6,bd)),v1=exp(-pow((bd-2.3)*3.2,2.))*(.35+.65*n1),st=ws*smoothstep(0.,.5,ba);
    col=mix(col,D(20.,112.,140.),.55*st*smoothstep(3.6,.9,bd));col=mix(col,D(168.,212.,222.),st*max(.55*fz,.42*v1));col=mix(col,mix(D(176.,208.,218.),D(238.,243.,243.),smoothstep(.25,.85,n0*.6+n1*.4+.25*(1.-bd))),st*core*mix(.94,.62,smoothstep(0.,14.,ba)));}}
  if(uTrK.x>0.){float tr=jtrail(xn);col=mix(col,mix(D(150.,196.,210.),D(236.,242.,243.),tr),.94*tr);}
  if(uLvW.w<=0.)col*=1.-.30*uJy*smoothstep(.50,.68,fbm2(vec2(p.x,p.z)*.007+vec2(uT*.020,uT*.012)+5.,3));
  float hz=1.-exp(-pow(t*uFogD,1.25));col=mix(col,mix(uFogL,uFogC,smoothstep(-.60,-.12,d.y)),hz);col=mix(col,D(24.,82.,112.),lf*.85*smoothstep(600.,2200.,t));vel=velOf(p,vec3(0.));vec4 cl=uVP*vec4(p,1.);dep=clamp(cl.z/cl.w*.5+.5,0.,1.);}
 col=mix(col,mix(uFogC,D(150.,186.,210.),.5),.66*exp(-abs(d.y+.004)/.018)*(1.-uLow)*(1.-.85*lf));col=mix(col,D(9.,10.,18.),.85*uLow*smoothstep(.34,.04,uv.x+uv.y*.6));
 oC=vec4(col,1.);oV=vec4(vel,0.,1.);gl_FragDepth=dep;}`;
const VS_LEAF=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aI;layout(location=2)in vec4 aK;uniform mat4 uVP,uPVP;uniform float uFr,uAmt,uAsp;uniform vec3 uO,uV,uS,uN;uniform float uJy,uOne,uPl;out vec2 q;out float a,sh,tb;flat out vec3 vk;
void main(){float L=44.;float al=mod(aI.x*L-uFr*(.62+.5*aK.x),L)+1.2;vec3 p=uO+uV*al+uS*((aI.y-.5)*2.*(2.5+al*.95))+uN*((aI.z-.35)*(3.+al*.95));p+=.5*vec3(sin(uFr*.3+aI.w*40.),cos(uFr*.23+aI.w*70.),0.);
 vec3 p0=p+uV*(.55+.4*aK.x)*.55;
 // the one flight: each leaf is torn off at its own moment, comes up from the grass below and later drops away again
 float r1=fract(aI.w*7.31+aK.y*3.17),r2=fract(aK.w*5.77+aI.x*9.13),t0=549.+30.*r1,up=smoothstep(t0,t0+16.,uPl),gone=smoothstep(614.+34.*r2,634.+34.*r2,uPl);
 if(uOne>0.){vec3 d=-uN*((1.-up)*(4.+al*.55)+gone*(6.+al*.8));p+=d;p0+=d;}if(uJy>0.){p=aI.xyz;p0=p;}vec4 c=uVP*vec4(p,1.),b=uPVP*vec4(p0,1.);vec2 A=vec2(uAsp,1.);vec2 m=(c.xy/c.w-b.xy/max(b.w,.05))*A;float ml=length(m);vec2 dr=ml>1e-4?m/ml:vec2(1,0);float an=aK.y*6.28+uFr*.2*(aK.z-.5);dr=normalize(mix(vec2(cos(an),sin(an)),dr,smoothstep(.01,.09,ml)));
 if(uOne>0.){float g=(r2-.5)*1.5+.55*sin(uFr*(.11+.17*r1)+aI.w*40.);dr=mat2(cos(g),sin(g),-sin(g),cos(g))*dr;}
 float sz=(.055+.30*aK.z*aK.z*aK.z)/max(c.w,2.2);if(uJy>0.)sz=(.012+.014*aK.z)/max(c.w,2.2);vec2 e=aQ.x*dr*(sz*1.9+min(ml*.45,.16))+aQ.y*vec2(-dr.y,dr.x)*sz*(.80+.5*aK.w);if(uOne>0.){tb=cos(uFr*(.23+.3*aK.x)+aK.y*30.);/* no leaf looks larger than a hand held out: those near the eye stay small and hardly draw out */sz=(.030+.055*r2+.03*r1*r1*r1)/max(c.w,4.2);e=aQ.x*dr*(sz*(1.5+.9*aK.w)+min(ml*.22,.035))+aQ.y*vec2(-dr.y,dr.x)*sz*(.72+.85*aK.x)*(.30+.70*abs(tb));}else tb=0.;
 vk=vec3(r1,r2,aK.x);q=aQ;sh=aK.w;a=c.w>.6&&(uJy>0.?.55:aI.w)<uAmt?min(1.,sz/(sz+ml*.20))*smoothstep(.6,1.6,c.w):0.;gl_Position=vec4(c.xy+e/A*c.w,c.zw);if(uJy>0.)a*=.85*smoothstep(46.,22.,c.w);if(uOne>0.)a=c.w>.6&&aI.w<.66&&up>0.&&gone<1.?min(1.,sz/(sz+ml*.16))*smoothstep(.6,1.6,c.w):0.;if(a<=0.)gl_Position=vec4(9.);}`;
const FS_LEAF=G_D+`in vec2 q;in float a,sh,tb;flat in vec3 vk;uniform float uJy,uOne;layout(location=0)out vec4 o;layout(location=1)out vec4 v;void main(){float w=pow(max(0.,1.-q.x*q.x),.8);float m=smoothstep(w,w*.10,abs(q.y))*smoothstep(1.,.45,abs(q.x));vec3 c=mix(D(52.,104.,18.),D(150.,200.,70.),sh);if(uJy>0.)c=sh<.55?mix(D(150.,132.,84.),D(196.,180.,128.),sh*1.8):D(206.,224.,230.);if(uOne>0.){float x=q.x,y=q.y-(vk.z-.5)*.7*(1.-x*x)+.2*(vk.z-.5),w0=pow(max(0.,1.-x*x),.85)*(.78+.34*(vk.x-.5)*x*2.+.22*(1.-vk.y))*(1.-.10*step(.5,vk.y)*abs(sin(x*11.)));
  m=smoothstep(w0,w0*.55,abs(y))*smoothstep(1.,.7,abs(x));
  vec3 g=mix(mix(D(46.,86.,16.),D(112.,152.,40.),vk.x),D(150.,142.,56.),step(.78,vk.y));
  c=g*(.55+.75*max(0.,tb*.8+.35*sign(y)))*(1.-.35*smoothstep(.09,.0,abs(y))*step(0.,tb))+D(40.,44.,10.)*pow(max(0.,tb),6.);}
 o=vec4(c*m*a,m*a);v=vec4(0.);}`;
// tone curve per channel, fitted on the brightness distribution of the clip in three parts of the shot
const DTONE=[[409,.88,.87,.935,-.055,-.085,-.022,1.20,1.33,1.17],[471,.88,.87,.935,-.055,-.085,-.022,1.20,1.33,1.17],[487,1.09,1.045,.985,-.028,-.012,-.034,1.035,1.04,1.30],[566,1.09,1.045,.985,-.028,-.012,-.034,1.035,1.04,1.30],[606,1.01,.945,.895,-.032,-.022,-.010,1.17,1.18,1.27],[693,1.01,.945,.895,-.032,-.022,-.010,1.17,1.18,1.27]];
const dTone=f=>{let i=0;while(i<DTONE.length-2&&f>DTONE[i+1][0])i++;const a=DTONE[i],b=DTONE[i+1],t=sstep(a[0],b[0],f),v=a.map((x,k)=>mix(x,b[k],t));return{gain:v.slice(1,4),lift:v.slice(4,7),gamma:v.slice(7,10)};};
SCENES.D={
 init(q){const LO=q<1;
  // sky: cloud panorama from tools/bake_cliffsky.py, decoded to scene light
  {const src=assetTex('D_sky.webp',{mips:false}),w=LO?1024:2048;this.pano=bakePano(new Prog('skydec',G_D+'in vec2 uv;uniform sampler2D uS;out vec4 o;void main(){vec3 t=textureLod(uS,uv,0.).rgb*255.,m=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4;m+=textureLod(uS,uv+vec2(cos(a),sin(a)*2.8)*.0042*sqrt(float(i)+.5),0.).rgb*255./12.;}t+=(t-m)*.28;float w=(m.r+m.g+m.b)/3.;t+=vec3(-34.,-11.,-1.)*smoothstep(238.,150.,t.r);t+=(w-206.)*vec3(.12,.08,.05);t=min(t,mix(t,vec3(226.,232.,240.),smoothstep(205.,245.,t.r)*.8));t=clamp(t,0.,246.);o=vec4(D(t.r,t.g,t.b),1.);}'),w,floor(w*.352),[rad(112),rad(-4),rad(74)],{uS:src},1);}
  // surfaces
  const G=cliffGeo(),mesh=l=>{let n=0;const v=[],ix=[];for(const k of l){const s=G[k];v.push(s.v);for(const i of s.ix)ix.push(i+n);n+=s.v.length/12;}const a=new Float32Array(n*12);let o=0;for(const b of v){a.set(b,o);o+=b.length;}if(l[0]==='spur')return new Mesh(spurShape(a),[3,3,4,2,2],ix);return new Mesh(a,[3,3,4,2],ix);};
  {const s=G.spur;for(let j=0;j<s.gy;j++)for(let i=0;i<s.gx;i++){const k=(j*s.gx+i)*12,sv=500+i/(s.gx-1)*128,F=ridgeFrame(sv);s.v[k+10]=sv;s.v[k+11]=(s.v[k]-F.p[0])*F.sd[0]+(s.v[k+1]-F.p[1])*F.sd[1]+(s.v[k+2]-F.p[2])*F.sd[2];}}
  {const c=spline(DIVE_D,CREST.f),v=G.cap.v;for(let k=0;k<v.length;k+=12)for(let q=0;q<3;q++)v[k+q]=c[q]+(v[k+q]-c[q])*CREST.k;this.capAt=(v,k)=>[c[0]+(v[k]-c[0])/CREST.k,-c[2]-(v[k+2]-c[2])/CREST.k,0,0];}
  // the far rock is a big block
  {const s=G.r_block;let x=0,z=0;const n=s.v.length/12;for(let k=0;k<s.v.length;k+=12){x+=s.v[k]/n;z+=s.v[k+2]/n;}for(let k=0;k<s.v.length;k+=12){s.v[k]=x+16+(s.v[k]-x)*1.2;s.v[k+1]*=1.75;s.v[k+2]=z+(s.v[k+2]-z)*1.2;}}
  const paint=(n,at,kind,G4,R4)=>{const s=G[n],src=assetTex('D_'+n+'.webp'),im=ASSET['D_'+n+'.webp'],tm=tex2D(s.gx,s.gy,gl.RGBA16F),d=new Float32Array(s.gx*s.gy*4);for(let i=0;i<s.gx*s.gy;i++)d.set(at(s.v,i*12,i),i*4);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,s.gx,s.gy,gl.RGBA,gl.FLOAT,d);
   const rt=new RT(im.width,im.height,1,{fmt:gl.RGBA8,mips:true}),K=PAINT[n];rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.pp,{uS:src,uTm:tm,uA:new Float32Array(K.flatMap(k=>k.slice(0,4))),uB:new Float32Array(K.flatMap(k=>k.slice(4))),uNK:K.length,uKind:kind,uGrid:[s.gx,s.gy],uG:G4,uR:R4});
   gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.deleteTexture(src);gl.deleteTexture(tm);return rt.tex[0];};
  this.pp=new Prog('paint',FS_PAINT);this.repaint=()=>{const T={spur:paint('spur',(v,k)=>[v[k+10]*1.36,v[k+11],0,0],0,[.235,.66,.035,.09],[.10,.28,.055,.10]),wall:paint('wall',(v,k,i)=>[i%G.wall.gx/(G.wall.gx-1)*1120,v[k+1],0,0],1,[.1,.6,.02,.05],[.5,.5,.02,.05]),cap:paint('cap',this.capAt,0,[.10,.62,.06,.16],[.50,.42,.05,.06])};for(const o of this.sheets||[])if(T[o.n])o.tex=T[o.n];return T;};const PT=this.repaint();
  this.sheets=[['wall',['wall']],['plat',['plat']],['rocks',Object.keys(G).filter(k=>k.startsWith('r_'))],['spur',['spur']],['cap',['cap']]].map(([n,l])=>({n,mesh:mesh(l),tex:PT[n]||assetTex('D_'+n+'.webp',{aniso:4})}));
  this.geo={plat:G.plat,wall:G.wall,spur:G.spur};this.G=G;const G0=this.G0=G;this.cliffJ=()=>this.sheetsJ||=(this.jm=[{v:G0.plat.v,ix:G0.plat.ix,st:12}],this.sheets).map(o=>{if(o.n!=='wall'&&o.n!=='cap'&&o.n!=='spur')return o;const l=o.n,g=G[l];let v=new Float32Array(g.v);
    if(l==='spur'){v=spurShape(v);v=cliffBreak(v,14,k=>sstep(548,536,g.v[k/14*12+10]),1.3);this.jm.push({v,ix:g.ix,st:14});return{...o,mesh:new Mesh(v,[3,3,4,2,2],g.ix)};}v=cliffBreak(v,12,null,l==='cap'?1.3:1.2);this.jm.push({v,ix:g.ix,st:12});return{...o,mesh:new Mesh(v,[3,3,4,2],g.ix)};}).concat((()=>{const s=cliffSaddle();this.jm.push({v:s.v,ix:s.ix,st:12});return[{n:'saddle',mesh:new Mesh(s.v,[3,3,4,2],s.ix),tex:this.sheets[0].tex}];})());
  this.rocksJ=mesh(Object.keys(G).filter(k=>k.startsWith('r_')&&!REEF.LOW.includes(k)));
  // water maps: distance to the shore, height of the land, shadow of the land on the water
  const hAt=(x,n)=>{for(const m of[G.maps.near,G.maps.far]){const u=(x-m.x)/m.dx-.5,v=(n-m.n)/m.dx-.5,i=floor(u),j=floor(v);if(i<0||j<0||i>m.w-2||j>m.h-2)continue;const a=u-i,b=v-j,k=j*m.w+i;return((m.b[k]*(1-a)+m.b[k+1]*a)*(1-b)+(m.b[k+m.w]*(1-a)+m.b[k+m.w+1]*a)*b)/255*m.hm;}return 0;},sh=V.norm([SUN_D[0],0,SUN_D[2]]),sl=SUN_D[1]/Math.hypot(SUN_D[0],SUN_D[2]);
  const mt=m=>{const d=new Uint8Array(m.w*m.h*4);for(let j=0,i=0;j<m.h;j++)for(let q=0;q<m.w;q++,i++){d[i*4]=m.a[i];d[i*4+1]=m.b[i];let s=0;if(m.a[i]/255*(m.hi-m.lo)+m.lo>-3){const x=m.x+(q+.5)*m.dx,n=m.n+(j+.5)*m.dx;for(let k=.6;k<165&&s<1;k*=1.15)s=max(s,sstep(-.5,.5,(hAt(x+sh[0]*k,n-sh[2]*k)-k*sl*1.42)/(2.2+.30*k)));}else s=1;d[i*4+2]=s*255;d[i*4+3]=255;}
   const t=tex2D(m.w,m.h,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,m.w,m.h,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);return{t,m:[m.x,m.n,m.w*m.dx,m.h*m.dx],r:[m.lo,m.hi,m.hm,0]};};this.far=mt(G.maps.far);this.near=mt(G.maps.near);
  this.wave=seaTile(LO?128:256,60,4.5,5);this.det=detailTile(LO?256:512);
  this.prog=new Prog('sheet',FS_SHEET,VS_SHEET);this.sea=new Prog('dsea',FS_DSEA);this.leaf=new Prog('leaf',FS_LEAF,VS_LEAF);{const R=rng(9),I=[];for(let i=0;i<260;i++)for(let k=0;k<8;k++)I.push(R());this.leaves=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,I,[4,4]);}DIVEFX.init();},
 // the land goes on behind the place where the clip begins (the one flight comes from there): the last piece of it once more, turned round at its edge
 inland(){if(this.inl)return this.inl;const Z=128.2,to=z=>2*Z+36-z-36*exp((z-Z)/120);return this.inl=['plat','wall'].map(n=>{const g=this.geo[n],v=new Float32Array(g.v);for(let k=0;k<v.length;k+=12){v[k+2]=to(v[k+2]);v[k+5]*=-1;}const ix=[];for(let i=0;i<g.ix.length;i+=3){const q=[g.ix[i],g.ix[i+1],g.ix[i+2]];if(q.every(j=>g.v[j*12+2]<=Z+.5))ix.push(...q);}return{n,mesh:new Mesh(v,[3,3,4,2],ix),tex:this.sheets.find(o=>o.n===n).tex};});},
 // the flight of 11_dive_path.js; she herself is drawn with the opening of the sea scene all the time
 camAt(f){const ly=LAY.cam('D',f);if(ly)return{env:ly,fg:ly.r};const sg=onCoast(f)?0:SLALOM.dive(f),c=sg?SLALOM.cam(sg):onCoast(f)?COASTP.cam(f):flyCam(FLY_D,placeAt(f));return{env:mkCam(c.w,c.p,c.F,.08,9e3),fg:mkCam(c.w,c.p,focal('D'))};},
 // place of the water behind the end of the broom, as the camera of picture f sees it: x, north, way flown
 foot(f){const c=this.camAt(f).env,t=M.pt(flyGlide(f),[0,-.12,1.0]),k=focal('D')/c.F/-t[2],d=M.dir(c.w,[t[0]*k,t[1]*k,-1]),s=-c.pos[1]/min(d[1],-.02);return[c.pos[0]+d[0]*s,-(c.pos[2]+d[2]*s)];},
 // on the coast every place of it keeps the strength with which it was made: when she rises from the water the trail ends there and stays behind
 wake(f){if(REACH.on(f))return REACH.wake(f);const o=new Float32Array(72),J=onCoast(f),on=J?BOATS.wet(max(f-14,6672+COASTP.K0)):sstep(676,684,f);if(on>0){let l=0,q=null;const P=[];for(let j=0;j<18;j++){let g=max(onCoast(f)?6672+COASTP.K0:672,f-j*(j<6?.5:1)-(j<6?0:-3));const p=g>=6000&&g<COASTP.A0?REACH.foot(g):this.foot(g);if(q)l+=Math.hypot(p[0]-q[0],p[1]-q[1]);P.push([p,l,g]);q=p;}const w0=DIVEFX.way(f);P.forEach(([p,l,g],j)=>o.set([p[0],p[1],w0-l,g<=672.01?0:J?BOATS.wet(g):on],j*4));}return o;},
 laySky(f,t){t+=COASTP.K0/FPS;const c=this.camAt(f).env,r=LAY.RTT('raw',W,H);r.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(this.skyp||=new Prog('dsky',G_NOISE+G_D+G_CAM+G_PANO+G_LIVE+`in vec2 uv;uniform vec3 uFogC;out vec4 o;void main(){vec3 d=camRay(uv),col=uLvK.z>0.?lvAll(d):pano(d,0.);float lf=smoothstep(-.22,-.50,d.x/length(d.xz));   // as in FS_DSEA, high above the water
 if(d.y>-.001&&lf>0.){float az=atan(d.x,-d.z);col=mix(col,D(206.,220.,232.),lf*.75*smoothstep(.20,.01,d.y)*smoothstep(.30,.62,fbm2(vec2(az*5.,d.y*30.)+4.,4)+.10));}
 o=vec4(mix(col,mix(uFogC,D(150.,186.,210.),.5),.66*exp(-abs(d.y+.004)/.018)*(1.-.85*lf)),1.);}`),{...camU(c,c,t),...LIVESKY.uni('D',c,LIVESKY.n()),uFogC:D(126,168,196),uPano:this.pano.tex,uPanoR:this.pano.range});return r;},
 frame(f,t){const P=POST,c=this.camAt(f),b=this.camAt(f-1),cam=c.env,pc=b.env,jn=onCoast(f),jr=!!(JX||JOURNEY||LAY.now),/* the one flight, in every leg of it */op=jn?COASTP.open(f):0,s=placeAt(jn?f<COASTP.A0?COASTP.dv(f):COASTP.d0:f),q=jn?BOATS.pose(f):poseTime(f),ships=jn||BOATS.seen,f0=f,ly=LAY.now,only=ly&&LAY.only;if(ships)SHIPS.init();if(jn)t-=200;else if(ly)t+=COASTP.K0/FPS;   // one clock with the dive
  const body0=(ly||jn&&globalThis.RKJ!==0)&&globalThis.RKB!==0,rs=body0&&!only&&REACH.on(f)?REACH.set(f,t,jn,cam,pc):null;   // the longer reach along the wall: what she comes from and what she comes to are drawn each at its place (34m_reach.js)
  if(ly)f=max(f,409);   // seen from the way that leads to it (38m_lay.js)
  gl.bindTexture(gl.TEXTURE_2D,this.pano.tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,jn?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);   // the painted sky ends 112 degrees to either side; beyond that it goes on mirrored
  const dv=sstep(470,515,s),lw=(1-sstep(22,70,cam.pos[1]))*(1-op);const U=camU(cam,pc,t),pan={uPano:this.pano.tex,uPanoR:this.pano.range},fog={uFogC:D(126,168,196),uFogL:D(62,124,148),uFogD:.00044,...LIVESKY.shade('D',LIVESKY.n())},sun=SUN_D;
  const it=riderItem(q,c.fg,b.fg,t,{uDressT:V.mix([.50,.52,.66],[.92,.94,1.0],sstep(500,528,s))});it.air=f;it.m=M.mul(c.fg.w,flyGlide(f));it.pm=M.mul(b.fg.w,flyGlide(max(409,f-.5)));if(jn)BOATS.item(it,f);if(typeof QOV!=='undefined'&&QOV)qRider(it);if(jn&&typeof SEAACT!=='undefined')SEAACT.act(it,f,cam.pos,pc.pos);const body=(ly||jn&&globalThis.RKJ!==0)&&globalThis.RKB!==0,/* the one flight: the whole cliff is one closed body (34h_rock_body.js) */[sNear,sFar]=body&&!only?ROCKM.maps():[this.near,this.far];
  const one=(JOURNEY||ly)&&!jn&&!only?1:0,my=one*sstep(541,562,f);   // the one flight: finer rock in the dive
  P.env.bind([0,0,0,1]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);if(only)LAY.lay(LAY.only,'D',f);else(rs?q_=>REACH.sea(this,rs,q_):q_=>fsq(this.sea,q_))({...U,...LIVESKY.uni('D',cam,LIVESKY.n()),...LIVESKY.shade('D',LIVESKY.n()),...pan,...fog,uFar:sFar.t,uNear:sNear.t,uWv:this.wave,uDet:this.det,uMF:sFar.m,uMN:sNear.m,uRF:sFar.r,uRN:sNear.r,uNewC:op,uJy:op,uSun:sun,uGlint:.42,uDeep:sstep(134,156,cam.pos[1]),uLow:lw,uFP:body?ROCKM.FOAM:FOAM,uWk:this.wake(f),uWq:[jn?BOATS.wet(f-14):sstep(676,684,f),sstep(16,3,cam.pos[1]),.62,ONEFLIGHT],uTr:NOTRAIL,uTrK:[0,.3,.05,30],uSpk:this.spk||[mix(.11,.16,lw),ly||rs?.0060:.0032,mix(.60,.55,lw)*(ly||rs?.55:1),mix(.17,.30,lw)]});
  if(ly&&LAY.back&&!only)LAY.dome2(LAY.back,'D',f,U);
  if(jn&&!only&&typeof OSEA!=='undefined')OSEA.draw({f,cam,pc,U,ships,live:LIVESKY.uni('D',cam,LIVESKY.n()),shade:LIVESKY.shade('D',LIVESKY.n()),pan,fog,far:sFar,target:P.env});   // the open sea behind the rocks (38n_a_open_sea.js)
  gl.depthFunc(gl.LESS);const sha=sstep(511,519,s)*sstep(616,611,s),G=M.mul(c.fg.view,EYEBACK.put(M.mul(c.fg.w,flyGlide(f)),c.fg)),far=G[14]/flyPose(q).p[2],hp=M.pt(G,[0,.2,.3]),hu=[.5+hp[0]/-hp[2]*c.fg.F/ASP*.5,.5+hp[1]/-hp[2]*c.fg.F*.5],
   shd=[hu[0]+(.457+.0012*noise1(f*.11)-hu[0])/far,hu[1]+(.241+.002*noise1(f*.13+5)-hu[1])/far,.043/far];   // the further ahead she is, the closer her shadow keeps to her
  // the one flight: sheets broken into ledges, a saddle between spur and cliff, turf made in metres (34_b_cliff_top.js), the steep sides in the rock of 34_a_face.js
  const lj=ly||jn&&globalThis.RKJ!==0,/* the way to the ships begins at the foot of the same rock: same sheets, same surface */land=lj?this.cliffJ():this.sheets,FACE={wall:1,cap:1,spur:1,saddle:1},rk=jn&&globalThis.RKJ!==0?1:one,ry=jn&&globalThis.RKJ!==0?1:my;
  const near=ly&&!jn?sstep(540,558,f)*sstep(674,660,f):0,wall=near*sstep(634,648,f);ROCKM.near=near;ROCKM.ru=mix(.92,.45,near)-.22*wall;/* the rock beside her in the dive is to be read while it rushes by */
  ROCKM.far=jn&&typeof STORMCOME!=='undefined'&&LIVESKY.n()!=null&&LIVESKY.n()>=STORMCOME.SEA0?1000:0;/* under the storm there is no land: the headlands far off are left out from the time on when the last rock beside her hides them */
  if(rs)REACH.rock(rs,fog);else if(body&&!only)ROCKM.draw(U,fog,cam);
  if(!only)for(const o of body?[]:ly&&f0<470?[...land,...this.inland()]:land){const big=lj&&o.n!=='rocks';if(s>=(o.n==='cap'?552:o.n==='spur'?640:1e9))continue; // behind the camera by then
   this.prog.use({...U,...fog,uKind:o.n==='spur'?1:0,uTex:o.tex,uDet:this.det,uGain:o.n==='wall'?V.mix([.72,.75,.78],[1.5,1.5,1.5],sstep(690,740,s)):[1,1,1],uSun0:sun,uRim:this.rim||=cliffRim(this.G0.plat.v),uJx:big?(o.n==='saddle'?2:1):0,uJy:0,uMy:big?(o.n==='spur'?1:0):ry,uMr:o.n==='rocks'?rk:0,uFc:big?(FACE[o.n]?globalThis.CLX??1.4:0):o.n==='wall'||o.n==='spur'?one:o.n==='cap'?1.4*one:0,uSunD:sun,uShd:[...shd,o.n==='spur'?sha*.95:0],uJr:0,uJg:0,uLk:[big&&o.n!=='spur'?0:o.n==='spur'?.5:o.n==='wall'?.6:1,0,o.n==='rocks'?.85:0,o.n==='wall'?1:0],uWet:o.n==='rocks'&&jr?1:0});(o.n==='rocks'&&jr?this.rocksJ:o.mesh).draw();}
  if(ly&&!only&&!body)(this.tf||=cliffTufts(this.jm,this.rim)).draw(U,fog,sun,cam.pos);
  if(one&&!ly){this.prog.use({...U,...fog,uKind:0,uJx:0,uTex:this.sheets[0].tex,uDet:this.det,uGain:[1,1,1],uJy:0,uMy:0,uMr:0,uFc:2,uSunD:sun,uShd:[0,0,0,0],uJr:0,uJg:0,uLk:[0,0,0,0]});(this.saddle||=faceSaddle(this.geo.spur)).draw();}
  if(jr&&!only&&!body)REEF.draw(U,fog);
  if(ships&&!only){if(!Object.prototype.hasOwnProperty.call(gl,'drawArrays')){OSEA.look({f,cam,live:LIVESKY.uni('D',cam,LIVESKY.n()),pan,fog});OSEA.seen=null;P.env.bind();}if(rs)REACH.ships(rs,fog,it);else SHIPS.draw(jn?f:f0+6000+(ly?COASTP.K0:0)/* the clock of the way to the ships */,ONEFLIGHT?{...U,uOcc:1,uFar:sFar.t,uMF:sFar.m,uRF:sFar.r}:U,fog,M.pt(it.m,[0,.2,.2]));}
  if(rs)REACH.air(rs,fog);else if(body&&!only){if(ly)COASTX.beck({...U,...fog});BIRDS.air(t,U,fog,cam);}   // the beck over the long wall, gulls and gannets, after sea and sky are laid (34e_coast_look.js, 34f_birds.js)
  const L={uPano:this.pano.tex,uPanoR:this.pano.range,uSun:V.norm([-.15,.92,.36]),uSunC:V.mix([3.3,3.0,2.6],[3.3,3.1,2.7],dv),uSky:[.50,.60,.76],uHor:V.mix([.50,.62,.70],[.34,.42,.44],dv),uGnd:V.mix([.16,.26,.26],[.20,.20,.16],dv*(1-lw)),uL2:V.norm([-.5,.3,.7]),uL2C:[.45,.5,.55],uEnvI:.45};if(jn&&typeof COASTL!=='undefined')COASTL.her(it,L,f);
  L.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,L);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);drawObjects([it],c.fg,b.fg,L,t);
  const am=sstep(549,561,s)*sstep(668,622,s);const over=()=>{if(only)return;DIVEFX.draw(f,cam,pc);if(one?s<=549||s>=690:am<=0)return;blendPre();const v=V.norm(V.sub(cam.pos,pc.pos)),sd=V.norm([-v[2],0,v[0]]);this.leaf.use({uJy:0,uOne:one,uPl:s,uVP:cam.vp,uPVP:pc.vp,uFr:f,uAmt:am*mix(.55,.20,sstep(596,630,s)),uAsp:ASP,uO:cam.pos,uV:v,uS:sd,uN:V.cross(sd,v)});this.leaves.draw();gl.disable(gl.BLEND);};
  return{rt:composite(P.env,P.fg,{dot:1,k:only?0:(1-.46*max(my,.8*one*sstep(409,450,f))*sstep(690,670,f))*(jn?BOATS.blur(f):1)*(1-.26*wall)*(1-.36*Math.max(near,ly&&!jn?1.4*sstep(500,520,f)*sstep(580,560,f):0))*mix(.75,.58,dv)*mix(1,mix(.58,.36,sstep(508,516,s)*sstep(540,528,s)),sstep(500,512,s)*sstep(600,560,s)),seed:floor(f),n:32,over}),grade:{bloom:.07,th:1.0,vig:mix(.30,.48,dv),con:mix(.08,.14,dv),sat:1.06,...dTone(s)}};}
};
