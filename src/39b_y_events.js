// ---------- the city: small things that happen beside her way: a sheer curtain that the wind draws out of a door, soap bubbles from a toy on a balcony, paper lanterns that rise over the street ----------
// All of it is a pure function of the time. What is see-through is drawn in the glow pass, blended over the finished houses (colour and velocity both weighted by its cover)
const CEVT=(()=>{
const h1=(k,j)=>{const v=sin(k*127.1+j*311.7+3.3)*43758.5453;return v-Math.floor(v);};
// ---- the curtain: cloth that never stretches: its way down is bent out of the door by the wind, waves run along it, pleats stand on it
const VS_C=`layout(location=0)in vec2 aQ;uniform vec4 uAt,uTo;out vec3 vP,vN;out vec2 vU;out vec4 vA,vB;
vec3 sail(vec2 q,float t){float sd=uTo.z,g=.5+.30*sin(t*.93+sd)+.20*sin(t*2.17+sd*1.7),L=uTo.y*q.y,k,th=.3,ox=0.,dy=0.,ds=L/12.;
 for(int i=0;i<12;i++){float s=(float(i)+.5)*ds;k=s/uTo.y;th=.05+(.52+.26*g)*smoothstep(.10,.55,k)-.34*smoothstep(.60,1.,k)*(1.25-g)+(.06+.46*k)*sin(s*3.3-t*5.1+q.x*1.4+sd)*smoothstep(0.,.35,k);ox+=sin(th)*ds;dy+=cos(th)*ds;}
 float y=-dy,lim=-uTo.w-max(ox-1.25,0.)*2.4,u=clamp(.5+.5*(y-lim)/.12,0.,1.);y=mix(lim,y,u)+.12*u*(1.-u);   // it lies over the rail, not through it
 float pl=(sin(q.x*uTo.x*13.+sd+q.y*1.3)*.62+sin(q.x*uTo.x*24.+sd*2.7-q.y*2.)*.38)*.050*(1.-.45*q.y);
 float x=(q.x-.5)*mix(uTo.x,uTo.x*1.30,smoothstep(0.,.8,q.y))+.13*q.y*q.y*sin(t*2.1+sd)+.05*q.y*sin(q.y*8.-t*4.3+q.x*3.);
 return vec3(x,y+sin(th)*pl,ox+cos(th)*pl);}
vec3 put(vec3 p){float c=cos(uAt.w),s=sin(uAt.w);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+uAt.xyz;}
void main(){vec3 p=put(sail(aQ,uT)),a=put(sail(aQ+vec2(.012,0.),uT))-p,b=put(sail(aQ+vec2(0.,.012),uT))-p;vP=p;vN=cross(b,a);vU=aQ;vA=uVP*vec4(p,1.);vB=uPVP*vec4(put(sail(aQ,uT-.012)),1.);gl_Position=vA;}`;
const FS_C=()=>CLITE.GLSL+`in vec3 vP,vN;in vec2 vU;in vec4 vA,vB;uniform vec4 uAt,uTo;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);float nv=dot(n,v);if(nv<0.){n=-n;nv=-nv;}vec4 m=cmap(vP.xz);float hg=vP.y-m.x,e=min(min(vU.x,1.-vU.x)*uTo.x*1.2,(1.-vU.y)*uTo.y),w=max(fwidth(e),.004);
 // thin voile: seen at a slant there is more thread in the way; hems are double
 float a0=mix(.32,.70,1.-smoothstep(.05,.05+w*1.5,e)),a=1.-pow(1.-a0,1./max(nv,.20));
 float room=exp(-length(vP-uAt.xyz)*.62);vec3 li=clight(n,m.w*.26,hg)*1.1+vec3(1.,.74,.46)*(.34+1.15*room)*(.75+.25*nv)+lampsAt(vP.xz)*.22*exp(-max(hg-4.,0.)*.07)+vec3(.07,.08,.12);
 vec3 c=vec3(.82,.80,.76)*li;o=vec4(cair(c,vP)*a,a);vec4 q=velo(vA,vB);vel=vec4(q.xyz*a,a);}`;
// ---- soap bubbles: a film with two faces. Its thickness runs from thin at the top to thick at the foot, the colours are the interference of the light from both faces; what it mirrors is the street
const VS_B=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;out vec2 vQ;out vec3 vP;out vec4 vA,vB;flat out vec4 vI;flat out vec3 vX,vY,vD;
void main(){vec3 d=uEye-iA.xyz;float l=length(d);d/=l;float px=uPx*l,r=max(iA.w,px*1.4);vX=normalize(cross(vec3(0,1,0),d));vY=cross(d,vX);vD=d;
 // the larger ones quiver a little
 float q=iC.y*sin(uT*7.+iB.w*40.),c=cos(iB.w*9.),s=sin(iB.w*9.);vec2 a=aQ*1.06,b=vec2(c*a.x+s*a.y,-s*a.x+c*a.y)*vec2(1.+q,1.-q);vec2 e=vec2(c*b.x-s*b.y,s*b.x+c*b.y);
 vec3 o_=(vX*e.x+vY*e.y)*r;vQ=a;vP=iA.xyz+o_;vI=vec4(iB.w,iC.x*pow(min(1.,iA.w/r),2.),r/px,0.);vA=uVP*vec4(vP,1.);vB=uPVP*vec4(iB.xyz+o_,1.);gl_Position=vA;}`;
const FS_B=()=>`in vec2 vQ;in vec3 vP;in vec4 vA,vB;flat in vec4 vI;flat in vec3 vX,vY,vD;
// the evening as a bubble sees it: the sky with the moon, lit windows on both sides, the lamps of the street, its dark ground
vec3 eve(vec3 r,float k){vec3 c=csky(vec3(r.x,max(r.y,.03),r.z))*1.2;float s=abs(r.x),h=smoothstep(.0,.06,s*1.9-abs(r.y))*smoothstep(.22,.34,s)*step(-.6,r.y/max(s,.01));vec2 q=vec2(r.z,r.y)/max(s,.05)*vec2(2.6,3.4);vec2 i=floor(q),f=fract(q)-.5,fw=min(fwidth(q),1.);float pw=max(fw.x,fw.y)*.8;k*=1.-smoothstep(.12,.42,pw);
 float on=step(.42,fract(sin(dot(i,vec2(12.9,78.2))+step(0.,r.x)*3.)*43758.5)),w=smoothstep(.32+pw+.03,.32-pw-.03,abs(f.x))*smoothstep(.30+pw+.03,.30-pw-.03,abs(f.y));vec3 wall=vec3(.20,.135,.085)+vec3(1.9,1.25,.62)*mix(.24,on*w,k);c=mix(c,wall,h);
 c=mix(c,vec3(.05,.04,.04),smoothstep(.02,-.10,r.y)*(1.-h));c+=vec3(1.7,1.0,.42)*exp(-pow((r.y+.05)/.10,2.))*(.35+.65*(1.-h));float m=dot(r,vec3(.60,.25,-.76));float mw=max(fwidth(m),.004);c+=vec3(8.,7.2,5.6)*smoothstep(.985-mw,.985+mw,m)*min(1.,.012/mw);return c;}
void main(){float r2=dot(vQ,vQ),r=sqrt(r2),w=max(fwidth(r),1e-3),ed=1.-smoothstep(1.-w*.75,1.+w*.75,r);if(ed<=0.)discard;float z=sqrt(max(1.-min(r2,.999),0.)),k=smoothstep(3.,12.,vI.z),t=uT;vec3 n=vX*vQ.x+vY*vQ.y+vD*z,b=vX*vQ.x+vY*vQ.y-vD*z;
 float nv=sqrt(max(1.-r2,0.)+w*1.1),sw=n2(vec2(n.x*2.1+vI.x*17.+t*.25,n.y*2.9-t*.4+n.z*1.7+vI.x*9.)),th=mix(780.,210.,smoothstep(-1.,1.,n.y))+330.*(sw-.5),ct=sqrt(1.-(1.-nv*nv)/1.77);
 vec3 pa=6.2832*2.66*th*ct/vec3(645.,540.,450.),pf=fwidth(pa);vec3 s2=mix(vec3(.5),.5-.5*cos(pa),(.45+.55*k)/(1.+pf*pf));float F=.022+.978*pow(1.-nv,5.);vec3 R=4.*F*s2/((1.-F)*(1.-F)+4.*F*s2);
 // the near face mirrors upright and small, the far face once more, upside down
 vec3 c=eve(reflect(-vD,n),k)*R+eve(reflect(-vD,-b),k)*R*(1.-R)*.8;float a=dot(R,vec3(.3333))*.75;c*=1.25;
 float e=ed*vI.y;o=vec4(cair(c,vP)*e,a*e);vec4 q=velo(vA,vB);vel=vec4(q.xyz*a*e,a*e);}`;
// ---- a paper lantern that rises: thin paper over a hoop, a flame in its mouth; brightest near the flame
const models=()=>{const M={},{turned,rod}=CWALK;
 {const g=CPLANT_G(),n=14,R=[[.235,0],[.262,.12],[.300,.32],[.325,.52],[.318,.70],[.268,.84],[.150,.925],[0,.95]],C=[[2.9,1.95,.80],[2.7,1.70,.62],[2.3,1.28,.40],[1.85,.92,.25],[1.45,.64,.155],[1.15,.46,.105],[.95,.36,.08],[.9,.33,.075]];
  // eight strips of paper pasted over ribs of cane: near her one sees them, the flame shines through low down, the crown is dim
  for(let i=0;i<n*3;i++)for(let j=0;j<R.length-1;j++){const u=(floor(i/3)+[0,.10,.90][i%3])/n,v=(floor(i/3)+[.10,.90,1][i%3])/n,a=u*2*PI,b=v*2*PI,m=(a+b)/2,k=(i%3===1?.60+.07*(floor(i/3)%3):.17)*[1.2,1.05,1,.9,.8,.7,.6][j],P=(a,j)=>[cos(a)*R[j][0]*(i%3===1?1:.992),R[j][1],sin(a)*R[j][0]*(i%3===1?1:.992)],o=g.v.length/10;for(const[q,c]of[[P(b,j),C[j]],[P(a,j),C[j]],[P(a,j+1),C[j+1]],[P(b,j+1),C[j+1]]])g.v.push(...q,cos(m),.123,sin(m),c[0]*k,c[1]*k,c[2]*k,2);g.I.push(o,o+1,o+2,o,o+2,o+3);}
  // seen from below: the paper inside, lit, and the flame
  {const o=g.v.length/10;for(let i=0;i<=n;i++){const a=i/n*2*PI;for(const[r,y,c]of[[.232,.004,[1.9,1.05,.32]],[.05,.30,[3.4,2.3,1.0]]])g.v.push(cos(a)*r,y,sin(a)*r,0,-1,0,...c,2);}for(let i=0;i<n;i++){const q=o+i*2;g.I.push(q,q+1,q+3,q,q+3,q+2);}}
  turned(g,0,0,[[.238,-.012],[.246,.006],[.236,.012]],n,[.10,.06,.03]);g.calm=1;/* no thin rods here: 39x_city_calm.js leaves it alone */M.skyl=g;}
 // the toy that blows the bubbles: a small box with a wheel of rings, clamped on the rail
 {const g=CPLANT_G(),B=(x,y,z,w,h,d,c,m=3)=>CMARKET.box(g,[x,y,z],[w,h,d],c,m);B(0,.12,-.02,.24,.17,.15,[.03,.30,.33]);B(0,.022,-.02,.10,.05,.12,[.06,.06,.07]);B(0,-.05,.045,.05,.13,.02,[.06,.06,.07]);const P=[];for(let i=0;i<=12;i++){const a=i/12*2*PI;P.push([cos(a)*.082,.13+sin(a)*.082,.075]);}rod(g,P,[.006],4,[.62,.40,.05]);
  for(let i=0;i<7;i++){const a=i/7*2*PI,x=cos(a)*.055,y=.13+sin(a)*.055,Q=[];for(let j=0;j<=8;j++){const b=j/8*2*PI;Q.push([x+cos(b)*.021,y+sin(b)*.021,.082]);}rod(g,Q,[.004],3,[.62,.40,.05]);}M.bubm=g;}
 return M;};
const CPLANT_G=()=>({v:[],I:[]});
// ---- where and when; made once, when the houses stand
const LATE=210;/* they keep the count of the pictures of the street, 39dz_short_city.js */let L_=null;const place=()=>L_||(L_=(()=>{const g=CITY.H(...CITY.EX),A=CITY.plan().lots.find(q=>q.bal&&q.bal.length>6&&abs(q.x-36.4)<1.5&&abs(q.z-942)<1.5),B=CITY.plan().lots.find(q=>q.bal&&q.bal.length>6&&abs(q.x-38)<1.5&&abs(q.z-981.4)<1.5),on=(q,i,z,o,e)=>[q.x+Math.sign(sin(q.rot))*(q.d/2+o),q.y+q.bal[i][0]+e,z];
 const out={A,B,on,curt:[],bub:[],lan:[],from:null};
 if(A)out.curt.push({at:[...on(A,5,938.2,.05,2.42),A.rot],to:[1.25,2.75,2.1,1.33]});if(B)out.curt.push({at:[...on(B,4,980.4,.05,2.42),B.rot],to:[1.25,2.65,5.3,1.33]});
 // her way and the way of the camera, to keep the air free there
 const W=[];for(let w=4120;w<=4570;w+=2){const c=CITY.rider.wView(w),m=CITY.rider.wMat(w);W.push({t:(w-LATE)/FPS,c:c.pos,h:[m[12],m[13],m[14]]});}
 const clear=(p,t0,t1,rc,rh)=>{for(const w of W){if(w.t<t0||w.t>t1)continue;const q=p(w.t);if(!q)continue;if(Math.hypot(q[0]-w.c[0],q[1]-w.c[1],q[2]-w.c[2])<rc)return false;if(Math.hypot(q[0]-w.h[0],q[1]-w.h[1]-.3,q[2]-w.h[2])<rh)return false;}return true;};
 // the bubbles: a breath out of the toy, then the wind along the street carries them towards her; they rise a little
 if(A){const p0=on(A,4,935.4,A.bal[4][1]*.95+.10,1.17);out.from=p0;for(let k=0;k<330;k++){const h=j=>h1(k,j),t0=(3850+k*1.55+h(9)*2)/FPS,life=9+6*h(1),r=h(2)<.16?.10+.08*h(3):.04+.055*h(3)*h(3)+.02*h(4),v=1.0+1.5*h(5),d=[cos((h(6)-.5)*1.5),(h(7)-.35)*.8,sin((h(6)-.5)*1.5)],w=[.10+1.25*h(8),.07+.27*h(10),1.15+1.1*h(11)],s=h(12)*50;
   const at=t=>{const a=t-t0;if(a<0||a>life)return null;const e=(1-Math.exp(-a*1.25))/1.25,z=min(1,a/2.5);return[p0[0]+d[0]*v*e+w[0]*a*z+.22*z*sin(a*.7+s),p0[1]+d[1]*v*e+w[1]*a*z+.16*z*sin(a*.9+s*1.7)+.03*sin(a*2.7+s),p0[2]+d[2]*v*e+w[2]*a*z*.9+.22*z*sin(a*.6+s*2.3)];};
   if(clear(at,t0,t0+life,1.5+r,1.7+r))out.bub.push({at,t0,life,r,s:h(13)});}}
 // the lanterns: over the street and over the roofs, each on its own way up; never in a house, never near her
 const lots=CITY.plan().lots.filter(q=>q.z<1010&&q.z>640&&abs(q.x-68)<60),free=p=>lots.every(q=>{const c=cos(q.rot),s=sin(q.rot),dx=p[0]-q.x,dz=p[2]-q.z,x=c*dx-s*dz,z=s*dx+c*dz;return abs(x)>q.w/2+3||abs(z)>q.d/2+3||p[1]>q.y+q.h+4;});
 for(let k=0;k<320&&out.lan.length<54;k++){const h=j=>h1(k+500,j),street=h(1)<.55,x0=street?54+13*h(2):28+82*h(2),z0=street?770+185*h(3):670+250*h(3),y0=g+(street?16+62*h(4):42+78*h(4)),v=.55+.55*h(5),s=h(6)*40,at=t=>{const a=t-4200/FPS;return[x0+.20*a+.5*sin(t*.31+s),y0+v*a+.12*sin(t*.8+s),z0-.14*a+.5*sin(t*.27+s*1.7)];};
  if(clear(at,0,1e9,5,5)&&free(at(4060/FPS))&&free(at(4200/FPS))&&free(at(4330/FPS)))out.lan.push({at,s:h(7),k:.95+.5*h(8)});}
 return out;})());
let R=null;const res=()=>R||(R=(()=>{const NX=26,NY=30,v=[],I=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)v.push(i/NX,j/NY);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const q=j*(NX+1)+i;I.push(q,q+1,q+NX+2,q,q+NX+2,q+NX+1);}
 const max=340,o={c:new Mesh(new Float32Array(v),[2],I),pc:new Prog('cevtc',CITYFS+FS_C(),CITYVS+VS_C),pb:new Prog('cevtb',CITYFS+FS_B(),CITYVS+VS_B),d:new Float32Array(max*12),max,n:0};o.va=gl.createVertexArray();gl.bindVertexArray(o.va);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
 o.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,o.ib);gl.bufferData(gl.ARRAY_BUFFER,o.d.byteLength,gl.DYNAMIC_DRAW);for(let k=0;k<3;k++){gl.enableVertexAttribArray(1+k);gl.vertexAttribPointer(1+k,4,gl.FLOAT,false,48,k*16);gl.vertexAttribDivisor(1+k,1);}gl.bindVertexArray(null);return o;})());
// the solid parts go to the things of the balconies (TB), a soft light round each lantern to the halos
const list=(TB,X,vis,d2,Ha)=>{const f=X.w-LATE;if(f<3835||f>4400)return;const P=place(),t=X.t-LATE/FPS,tp=t-.36/FPS,ey=X.cam.pos,ep=X.pcam?X.pcam.pos:ey;if(P.from&&vis(P.from,1))TB.bubm.add(P.from[0]-.10,P.from[1]-.14,P.from[2],PI/2,1,1,1,.3);
 for(const q of P.lan){const p=q.at(t),b=q.at(tp),d=d2(...p);if(d>520||!vis(p,2))continue;const fl=1+.05*sin(t*5.1+q.s*60)+.03*sin(t*8.7+q.s*90);TB.skyl.add(p[0],p[1],p[2],q.s*6+t*.12,q.k,q.k,q.k,q.s,...b.map((v,i)=>v+(ep[i]-ey[i])*.65*sstep(40,14,d)));/* close by she passes them so fast that they would smear to a blot: the eye goes along with them a little */const ha=fl*(.25+.75*sstep(8,45,d)+.7*sstep(60,140,d));Ha.add(p[0],p[1]+.35*q.k,p[2],1.5,.34*ha,.18*ha,.055*ha,1);}};
// the see-through ones, from far to near; blending is on, depth is only tested
const glow=X=>{const T_=X.t-LATE/FPS;if(X.pass!=='main'||X.w-LATE<3835||X.w-LATE>4400||!(JOURNEY||JX))return;const P=place(),r=res(),eye=X.cam.pos;gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 for(const c of P.curt)if(X.vis([c.at[0],c.at[1]-.8,c.at[2]],3)){r.pc.use({...X.u,uAt:c.at,uTo:c.to});r.c.draw();}
 const B=[];for(const b of P.bub){const p=b.at(T_);if(!p||!X.vis(p,.4))continue;const q=b.at(T_-.36/FPS)||p,a=T_-b.t0,e=sstep(0,.45,a),x=sstep(b.life,b.life-.14,a);B.push([Math.hypot(p[0]-eye[0],p[1]-eye[1],p[2]-eye[2]),p,b.r*(.25+.75*e)*(1+.12*(1-x)),q,b.s,sstep(0,.15,a)*x,.012+.35*b.r*(1-.6*sstep(1,4,a))]);}
 B.sort((a,b)=>b[0]-a[0]);r.n=min(B.length,r.max);for(let i=0;i<r.n;i++){const b=B[i];r.d.set([...b[1],b[2],...b[3],b[4],b[5],b[6],0,0],i*12);}
 if(r.n){r.pb.use(X.u);gl.bindVertexArray(r.va);gl.bindBuffer(gl.ARRAY_BUFFER,r.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,r.d,0,r.n*12);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,r.n);}gl.bindVertexArray(null);gl.blendFunc(gl.ONE,gl.ONE);};
return{models,list,glow,place,reset:()=>{L_=null;}};})();
