// ---------- the city: fountains. Basin, column and two bowls of pale stone, wet where the water reaches; lamps under water; jets that rise and fall in single strands,
// water that runs over the rims of the bowls; rings where it falls in. The water is a function of the time only ----------
const CFOUNT=(()=>{
const G=()=>({v:[],I:[]}),st=[.40,.37,.31],wet=[.20,.19,.165];
// one size: basin 5 m in radius (the street scales it), the water stands at .52, in the bowls at 2.26 and 3.42
const model=()=>{const g=G(),T=CWALK.turned;T(g,0,0,[[5.95,0],[5.95,.13],[5.88,.16],[5.35,.17]],48,st);T(g,0,0,[[5.30,.16],[5.30,.26],[5.16,.32],[5.10,.52],[5.18,.60],[5.42,.64],[5.45,.70],[5.40,.76],[5.05,.77],[4.96,.72],[4.94,.40]],48,st);
 T(g,0,0,[[1.15,.30],[1.15,.62],[1.0,.70],[.62,.80],[.50,1.0],[.56,1.25],[.40,1.55],[.36,1.80],[.50,1.90],[.95,2.0],[1.55,2.18],[1.80,2.32],[1.83,2.37],[1.74,2.38],[1.62,2.30],[1.60,2.20]],28,wet);
 T(g,0,0,[[.42,2.2],[.42,2.40],[.30,2.50],[.22,2.75],[.25,2.95],[.18,3.10],[.24,3.18],[.55,3.28],[.80,3.44],[.82,3.48],[.75,3.485],[.70,3.42],[.70,3.36]],22,wet);T(g,0,0,[[.16,3.36],[.12,3.52],[.18,3.60],[.17,3.72],[.05,3.82],[.03,3.86]],12,wet);
 for(let i=0;i<16;i++){const a=(i+.5)/16*2*PI,c=cos(a),s=sin(a);T(g,c*4.62,s*4.62,[[.07,.45],[.07,.60],[.04,.62],[.03,.68]],7,[.28,.20,.09],4);}
 for(let i=0;i<8;i++){const a=i/8*2*PI;CWALK.rod(g,[[cos(a)*5.11,.20,sin(a)*5.11],[cos(a)*5.16,.60,sin(a)*5.16]],[.10,.085],6,st);}return g;};
const VS=`layout(location=0)in vec4 aQ;layout(location=1)in vec4 aK;uniform vec4 uAt;uniform vec2 uTm;out vec3 vP;out vec4 vQ,vA,vB;flat out float vK;
// a jet: from the nozzle at the rim towards the middle, u way along it
vec3 jet(float u,float a,float t){float w=.06*sin(t*1.7+a*5.)+.04*sin(t*2.9+a*11.),r=mix(4.62,1.95+w*2.,u);return vec3(cos(a)*r,.66+4.*u*(1.-u)*(1.85+w)-.16*u,sin(a)*r);}
vec3 top(float u,float a,float t){float w=.05*sin(t*2.3+a*3.);return vec3(cos(a)*.62*u*u,3.86+4.*u*(1.-u*.94)*(1.15+w)*(1.-u*.12)-u*.55,sin(a)*.62*u*u);}
vec3 at(vec3 p){return p*uAt.w+uAt.xyz;}
void main(){float k=aK.x,t=uTm.x;vK=k;vec3 p,q;vQ=vec4(aQ.xy,aK.yz);
 if(k<.5){p=vec3(aQ.x,aK.y,aQ.y);q=p;}
 else if(k<2.5){float u=aQ.x,a=aK.y,e=.02;vec3 b;if(k<1.5){p=jet(u,a,t);b=jet(u+e,a,t);q=jet(u,a,uTm.y);}else{p=top(u,a,t);b=top(u+e,a,t);q=top(u,a,uTm.y);}vec3 w=at(p),d=normalize(b-p),s=normalize(cross(d,normalize(uEye-w)));float wd=mix(.030,k<1.5?.13:.10,u*u)+.012,mn=uPx*length(uEye-w)*.9/uAt.w;vQ.w=min(1.,wd/max(mn,wd));wd=max(wd,mn);p+=s*aQ.y*wd;q+=s*aQ.y*wd;}
 else{float a=aQ.x*6.2832,h=aQ.y,r=aK.y*(1.+.10*h)+.05*sqrt(h);p=vec3(cos(a)*r,mix(aK.z,aK.w,h),sin(a)*r);q=p;vQ=vec4(aQ.x*aK.y*6.2832,h,aK.z-aK.w,aK.y);}
 vP=at(p);vA=uVP*vec4(vP,1.);vB=uPVP*vec4(at(q),1.);gl_Position=vA;}`;
// the water in the basin and in the bowls
const FS=()=>CLITE.GLSL+`in vec3 vP;in vec4 vQ,vA,vB;flat in float vK;uniform vec4 uAt;uniform vec2 uTm;
void main(){if(vP.y<uClip)discard;vec2 p=vQ.xy;float t=uTm.x,r=length(p),lvl=vQ.z,big=step(lvl,1.),fw=length(fwidth(p));vec3 v=normalize(uEye-vP);vec2 g=vec2(0.);float foam=0.;
 // rings round the places where the strands fall in
 if(big>.5){float an=atan(p.y,p.x),n=16.,i=floor(an/6.2832*n+.5);for(int k=-1;k<=1;k++){float a=(i+float(k)+.0)/n*6.2832+.19635;vec2 c=vec2(cos(a),sin(a))*1.95,d=p-c;float l=length(d)+1e-3,h=fract(sin((i+float(k))*12.9)*43758.5);g+=d/l*cos(l*17.-t*9.-h*6.)*exp(-l*1.7)*.26;foam+=exp(-l*l*22.)*(.55+.45*sin(t*11.+h*40.+l*30.));}
  float w=abs(r-1.95);g+=p/max(r,.1)*cos((r-1.9)*15.-t*8.)*exp(-abs(r-1.9)*1.1)*.16;foam+=.55*exp(-w*w*26.)*n2(vec2(an*9.,t*3.));}
 else{g+=p/max(r,.05)*cos(r*22.-t*10.)*.12;foam+=.35*exp(-r*r*7.);}
 vec3 a=n2d(p*2.3+t*vec2(.5,.3)),b=n2d(p*5.1-t*vec2(.4,.7)+7.);g+=a.yz*.10+b.yz*.07;float lod=smoothstep(.10,.45,fw);g*=1.-lod*.8;vec3 n=normalize(vec3(-g.x,1.,-g.y));
 // lamps under water: light pools round them, drawn into moving threads; the water deep green blue between
 vec2 q=p+g*.55;float L=0.;if(big>.5){for(int k=0;k<8;k++){float an=(float(k)+.5)*.7854;vec2 c=vec2(cos(an),sin(an))*3.35;vec2 d=q-c;L+=exp(-dot(d,d)*1.35)+.20*exp(-dot(d,d)*.30);}L+=.22*exp(-r*r*.25);}else L=.55;
 float ca=mix(pow(1.-abs(sin((n2(q*2.1+t*.45)+n2(q*3.7-t*.35))*4.5)),4.),.18,lod);vec3 c=mix(vec3(.010,.040,.050),vec3(.020,.085,.095),big)*(.4+L)+mix(vec3(.05,.40,.42),vec3(.50,.92,.86),clamp(L*.75,0.,1.))*L*(.26+.62*ca);
 c+=(vec3(.42,.66,.66)*(.25+L*.7)+lampsAt(vP.xz)*.35)*clamp(foam,0.,1.)*.65;
 vec3 rf=reflect(-v,n);float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);c=c*(1.-f)+(csky(vec3(rf.x,abs(rf.y)+.02,rf.z))+lampsAt(vP.xz+rf.xz*2.)*.7)*f;o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
// strands and falling sheets: light in the water, added
const FG=()=>`in vec3 vP;in vec4 vQ,vA,vB;flat in float vK;uniform vec4 uAt;uniform vec2 uTm;
void main(){if(vP.y<uClip)discard;float t=uTm.x,a;float hg=(vP.y-uAt.y)/uAt.w,l=length(uEye-vP);vec3 c=mix(vec3(.62,.95,.92),vec3(.78,.90,1.),smoothstep(.6,3.,hg))*(.30+.70*exp(-max(hg-.5,0.)*.75));
 if(vK<2.5){float u=vQ.x,y=vQ.y,s=mix(n2(vec2(u*16.-t*5.5+vQ.z*9.,y*1.6+vQ.z*3.)),.5,smoothstep(.03,.12,fwidth(u))),e=max(0.,1.-y*y);a=e*(.35+.65*mix(1.,smoothstep(.35,.75,s),smoothstep(.25,.85,u)))*mix(1.,.45,u)*vQ.w*smoothstep(0.,.03,u)*(vK<1.5?1.:smoothstep(1.,.8,u));c*=a*.62;}
 else{float x=vQ.x,h=vQ.y,fx=fwidth(x),s=mix(n2(vec2(x*5.,h*vQ.z*1.3-t*2.6)),.5,smoothstep(.1,.4,fx)),s2=mix(n2(vec2(x*15.+3.,h*vQ.z*2.1-t*3.8)),.5,smoothstep(.03,.13,fx));a=smoothstep(.34,.80,s*.6+s2*.4+.10*(1.-h))*(.55+.45*(1.-h));c*=a*.34;}
 o=vec4(c*exp(-l*.0004),0.);vel=vec4(0.);}`;
let R_=null;
const res=()=>R_||(R_=(()=>{const mk=(v,I)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);for(const k of[0,1]){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,4,gl.FLOAT,false,32,k*16);}const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return{va,n:I.length};};
 const v=[],I=[],w=[],J=[],P=(L,...a)=>{L.push(...a);return L.length/8-1;};for(const[r,y]of[[4.95,.52],[1.64,2.26],[.72,3.42]]){const c=P(v,0,0,0,0, 0,y,0,0),n=40;for(let i=0;i<=n;i++){const a=i/n*2*PI;P(v,cos(a)*r,sin(a)*r,0,0, 0,y,0,0);if(i)I.push(c,c+i+1,c+i);}}
 const strip=(k,a,h,n)=>{let o=-1;for(let i=0;i<=n;i++){const p=P(w,i/n,-1,0,0, k,a,h,0),q=P(w,i/n,1,0,0, k,a,h,0);if(o>=0)J.push(o,o+1,q,o,q,p);o=p;}};for(let i=0;i<16;i++)strip(1,(i+.5)/16*2*PI,(i*.618)%1,18);for(let i=0;i<9;i++)strip(2,i/9*2*PI,(i*.414)%1,14);
 for(const[r,y0,y1]of[[1.80,2.34,.54],[.80,3.45,2.28]]){const n=36,m=4,o=w.length/8;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)P(w,i/n,j/m,0,0, 3,r,y0,y1);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const q=o+j*(n+1)+i;J.push(q,q+1,q+n+2,q,q+n+2,q+n+1);}}
 return{a:mk(v,I),b:mk(w,J),p:new Prog('cfount',CITYFS+FS(),CITYVS+VS),g:new Prog('cfountg',CITYFS+FG(),CITYVS+VS)};})());
const each=(X,L,f)=>{for(const[x,z,k]of L){const y=CITY.H(x,z),e=X.cam.pos,d=Math.hypot(e[0]-x,e[1]-y,e[2]-z);if(d<900&&X.vis([x,y+3*k,z],7*k))f([x,y,z,k],d);}};
return{model,draw(X,L){each(X,L,A=>{const r=res();r.p.use({...X.u,uAt:A,uTm:[X.t,X.t-.36/FPS]});gl.bindVertexArray(r.a.va);gl.drawElements(gl.TRIANGLES,r.a.n,gl.UNSIGNED_INT,0);});},
 glow(X,L){each(X,L,(A,d)=>{if(d>520)return;const r=res();r.g.use({...X.u,uAt:A,uTm:[X.t,X.t-.36/FPS]});gl.bindVertexArray(r.b.va);gl.drawElements(gl.TRIANGLES,r.b.n,gl.UNSIGNED_INT,0);});}};})();
