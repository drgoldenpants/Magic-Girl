// ---------- the city: pigeons. Bodies with neck, head, beak and a fan of tail feathers; wings with shoulder, elbow and wrist, a sheet of covert feathers and
// single flight feathers that bend with the beat. White, grey and pied birds. One mesh for the bird in the air, one for the bird on the ground;
// the wings beat in the vertex shader, so that the motion blur knows them too ----------
const CBIRD=(()=>{
const G=()=>({v:[],I:[]});
// colour of a vertex as shares: x = grey of the upper side, y = dark (bars, tips, tail band), z = 1 neck that shimmers, 2 beak, 3 eye, 4 foot, 5 white patch over the beak
const vert=(g,p,n,c,b)=>{g.v.push(...p,...n,...c,...b);return g.v.length/13-1;};
const B0=[0,0,0,0];
// a body along points with sections [rx, ry], smooth
const loft=(g,P,R,n,col,b=()=>B0)=>{const m=P.length,o=g.v.length/13;for(let i=0;i<m;i++){const a=P[max(0,i-1)],c=P[min(m-1,i+1)],d=V.norm(V.sub(c,a)),x=[1,0,0],y=V.norm(V.cross(d,x)),dr=(R[min(m-1,i+1)][0]-R[max(0,i-1)][0])/(V.len(V.sub(c,a))||1);
  for(let j=0;j<=n;j++){const t=j/n*2*PI,k=cos(t),s=sin(t),p=V.add(P[i],V.add(V.mul(x,k*R[i][0]),V.mul(y,s*R[i][1]))),nr=V.norm(V.add(V.add(V.mul(x,k/R[i][0]),V.mul(y,s/R[i][1])),V.mul(d,-dr/R[i][0])));vert(g,p,nr,col(i/(m-1),t,p),b(p));}}
 for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const q=o+i*(n+1)+j;g.I.push(q,q+1,q+n+2,q,q+n+2,q+n+1);}};
// one feather: from a along d (unit), length L, half width w, slightly hollow, its front edge darker; y lifts it, up its upper side
const feather=(g,a,d,L,w,y,col,b,N=4)=>{const s=V.norm(V.cross([0,1,0],d)),o=g.v.length/13;for(let i=0;i<=N;i++){const t=i/N,ww=w*(t<.12?.55+t*3.7:1)*(t>.72?Math.sqrt(max(0.02,1-((t-.72)/.29)**2)):1),p=V.add(a,V.mul(d,L*t));
  for(const e of[-1,0,1]){const q=V.add(p,V.mul(s,e*ww));q[1]+=y-(e?.18*ww:0);vert(g,q,V.norm([s[0]*e*.35,1,s[2]*e*.35]),col(t,e),b(t));}}
 for(let i=0;i<N;i++)for(let k=0;k<2;k++){const q=o+i*3+k;g.I.push(q,q+1,q+4,q,q+4,q+3);}};
const lead=x=>x<.09?mix(.046,.041,(x-.03)/.06):x<.165?mix(.041,.072,sstep(.09,.165,x)):.072+.006*(x-.165)/.04,trail=x=>-.074-.006*sin((x-.03)*22)+.014*sstep(.10,.165,x);
const fly=()=>{const g=G(),back=(u,t,p)=>[sstep(-.2,.5,sin(t))*(p[2]<-.07?.25:1),0,p[2]>.082&&p[2]<.135?1:0];
 loft(g,[[0,.004,-.150],[0,.004,-.120],[0,.002,-.080],[0,-.002,-.030],[0,-.004,.020],[0,-.001,.064],[0,.010,.098],[0,.021,.122],[0,.030,.143],[0,.033,.160],[0,.031,.174],[0,.029,.180]],
  [[.014,.007],[.024,.013],[.038,.027],[.050,.044],[.054,.051],[.048,.048],[.035,.039],[.025,.030],[.0225,.0245],[.0195,.0205],[.012,.0125],[.006,.0055]],14,back,p=>[0,0,0,sstep(.09,.13,p[2])]);
 loft(g,[[0,.030,.174],[0,.0285,.186],[0,.026,.197],[0,.022,.203]],[[.0065,.0062],[.005,.0048],[.0033,.0034],[.0008,.0008]],8,()=>[0,0,2],()=>[0,0,0,1]);
 for(const s of[-1,1]){loft(g,[[s*.0162,.0385,.158],[s*.0205,.0390,.158],[s*.0222,.0392,.158]],[[.0045,.0045],[.004,.004],[.0006,.0006]],7,()=>[0,0,3],()=>[0,0,0,1]);loft(g,[[s*.003,.0345,.174],[s*.0035,.0350,.180],[s*.003,.0335,.186]],[[.002,.002],[.0036,.0032],[.001,.001]],5,()=>[0,0,5],()=>[0,0,0,1]);
  // the coverts: one sheet, thick at the front edge
  for(const up of[1,-1]){const o=g.v.length/13,NX=12,NZ=6;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const x=.026+.180*i/NX,v=j/NZ,z=mix(lead(x),mix(trail(x)*.40,.035,sstep(.150,.206,x)),v),h=.0085*Math.sqrt(v)*(1-v)*2.4*(1-.55*i/NX),y=.030+.008*sin(PI*v)+(up>0?h:-h*.3);
     vert(g,[s*x,y,z],V.norm([0,up,(.5-v)*(up>0?.9:.4)]),[up>0?.75:.22,up>0&&v>.70&&v<.90&&x<.15?.9:0,0],[x,0,0,0]);}
   for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const q=o+j*(NX+1)+i;g.I.push(q,q+1,q+NX+2,q,q+NX+2,q+NX+1);}}
  // secondaries, then the ten primaries that open like a hand
  for(let k=0;k<10;k++){const u=k/9,x=.034+.122*u,z=.004,d=V.norm([s*(-.10+.42*u*u),0,-1]);feather(g,[s*x,.030-.0008*k,z],d,z-trail(x)+.004,.0098,-.001,(t,e)=>[.60+(e>0?.12:0),t>.55&&t<.72?.8:t>.93?.4:0,0],()=>[x,0,0,0],4);}
  for(let k=0;k<10;k++){const u=k/9,a=(14+86*Math.pow(u,.86))*PI/180,L=.104+.050*sin(PI*min(1,u*.62+.12)),b=[s*mix(.158,.204,u),.031-.0009*k,mix(.006,.070,u)];feather(g,b,[s*sin(a),0,-cos(a)],L,mix(.0112,.0082,u),-.001,(t,e)=>[.50+(e*s>0?.18:0),sstep(.55,.95,t)*.85,0],t=>[.20,t,0,0],5);}}
 // the tail: twelve feathers, spread by the shader
 for(let k=0;k<12;k++){const u=k/11*2-1;feather(g,[u*.012,.006+.0022*(1-abs(u))+.0006*k,-.128],V.norm([u*.10,0,-1]),.118-.010*u*u,.0098,0,(t,e)=>[.55+(e>0?.12:0),t>.74&&t<.92?.9:0,0],t=>[0,0,u*(.02+t),0],4);}
 return g;};
const sit=()=>{const g=G(),c=cos(.50),s_=sin(.50),tl=p=>[p[0],.128+(p[1]*c+p[2]*s_),p[2]*c-p[1]*s_];
 loft(g,[[0,0,-.135],[0,0,-.10],[0,-.004,-.05],[0,-.008,.0],[0,-.006,.045],[0,.004,.078]].map(tl).concat([[0,.183,.066],[0,.206,.075],[0,.226,.083],[0,.240,.090],[0,.246,.096]]),[[.018,.012],[.030,.022],[.046,.043],[.054,.054],[.050,.052],[.039,.043],[.029,.032],[.0225,.025],[.0225,.0235],[.0185,.018],[.008,.007]],12,(u,t,p)=>[sstep(-.1,.6,-sin(t))*(p[1]<.14&&p[2]<-.06?.3:.8),0,p[1]>.150&&p[1]<.212?1:0],p=>[0,0,0,sstep(.15,.22,p[1])]);
 loft(g,[[0,.232,.101],[0,.229,.113],[0,.224,.121]],[[.006,.006],[.004,.004],[.0008,.0008]],7,()=>[0,0,2],()=>[0,0,0,1]);
 for(const s of[-1,1]){loft(g,[[s*.0165,.236,.087],[s*.0208,.2365,.087],[s*.0222,.2365,.087]],[[.0045,.0045],[.004,.004],[.0006,.0006]],6,()=>[0,0,3],()=>[0,0,0,1]);
  // the folded wing along the flank with its two bars, the long feathers crossed over the tail
  {const o=g.v.length/13,NX=9,NZ=6;for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const u=i/NX,v=j/NZ,z=mix(.050,-.125,u),w=.046*Math.pow(sin(PI*(.12+.80*(1-u*.78))),.8),a=mix(-1.05,.62,v),r=[.0565*(1-.45*u*u),.058*(1-.5*u*u)],p=[s*cos(a)*(r[0]+.004*sin(PI*v)),-sin(a)*w*1.05+.010-.014*u,z];const q=tl(p),n=V.norm([s*cos(a),-sin(a)*.8*c+.1,-(-sin(a))*s_*.4]);vert(g,q,n,[.72,(u>.52&&u<.60||u>.70&&u<.77)&&v<.9?.95:0,0],B0);}
   for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const q=o+j*(NX+1)+i;g.I.push(q,q+1,q+NX+2,q,q+NX+2,q+NX+1);}}
  for(let k=0;k<4;k++){const a=tl([s*(.030-.004*k),.026-.004*k,-.075]),b=tl([-s*(.004*k-.006),.018-.003*k,-.215+.010*k]);feather(g,a,V.norm(V.sub(b,a)),V.len(V.sub(b,a)),.010,.001*k,t=>[.55,.35+.6*t,0],()=>B0,3);}
  // legs and toes
  const f=[s*.024,0,.006];loft(g,[[s*.022,.085,-.012],[s*.023,.045,-.006],[f[0],.006,f[2]]],[[.011,.011],[.005,.005],[.0036,.0036]],6,()=>[0,0,4]);for(const a of[-.5,0,.5,PI]){const e=[f[0]+sin(a)*.030,.002,f[2]+cos(a)*.030];loft(g,[[f[0],.005,f[2]],[(f[0]+e[0])/2,.005,(f[2]+e[2])/2],e],[[.0034,.0034],[.003,.003],[.001,.001]],4,()=>[0,0,4]);}}
 for(let k=0;k<7;k++){const u=k/6*2-1,a=tl([u*.012,.004,-.120]),b=tl([u*.030,-.004,-.245]);feather(g,a,V.norm(V.sub(b,a)),V.len(V.sub(b,a)),.011,.0008*k,t=>[.55,t>.74&&t<.93?.9:0,0],()=>B0,3);}
 return g;};
const VS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec4 aB;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec4 iC;layout(location=7)in vec4 iD;
out vec3 vP,vN,vC;out vec4 vA,vB;flat out float vS;out float vT,vO;
void tn(inout vec3 p,inout vec3 n,vec3 o,float a,float b){float c=cos(a),s=sin(a);p-=o;p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);n.xy=vec2(c*n.x-s*n.y,s*n.x+c*n.y);c=cos(b);s=sin(b);p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);p+=o;}
// the bird in its own measure at phase ph of the beat
void pose(inout vec3 p,inout vec3 n,float ph,float amp){float x=aB.x;
 if(x>0.){float g=aP.x<0.?-1.:1.,up=max(0.,cos(ph)),bend=-amp*.62*cos(ph-.25)*aB.y*aB.y;p.x*=g;n.x*=g;
  tn(p,n,vec3(.165,.030,.030),(-.05-amp*(.06+.50*sin(ph-1.10)))*smoothstep(.150,.185,x)+bend,(.62*up*amp+(1.-min(1.,amp*1.6))*.10)*smoothstep(.150,.185,x));
  tn(p,n,vec3(.090,.030,.010),(-.10-amp*(.02+.40*sin(ph-.60)))*smoothstep(.070,.108,x),-.34*up*amp*smoothstep(.070,.108,x));
  tn(p,n,vec3(.030,.026,.005),.16+amp*(.10+.86*sin(ph)),.16*up*amp);p.x*=g;n.x*=g;}
 if(aB.z!=0.){float a=aB.z*iD.z;p.x+=a*.115;p.z+=a*a*.045;p.y+=abs(a)*.012;}
 if(aB.w>0.){float a=iD.w*aB.w,c=cos(a),s=sin(a);vec3 o=vec3(0.,p.y,.10);p-=o;p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);p+=o;}}
vec3 turn(vec3 p){float c=cos(iB.y),s=sin(iB.y);p.xy=vec2(c*p.x-s*p.y,s*p.x+c*p.y);c=cos(iB.x);s=sin(iB.x);p.yz=vec2(c*p.y+s*p.z,-s*p.y+c*p.z);c=cos(iA.w);s=sin(iA.w);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
void main(){vec3 p=aP,n=aN,q=aP,u=aN;pose(p,n,iB.z,iB.w);pose(q,u,iD.y,iB.w);p.y-=.016*iB.w*sin(iB.z-.2);q.y-=.016*iB.w*sin(iD.y-.2);vP=turn(p*iC.w)+iA.xyz;vN=turn(n);vC=aC;vS=iD.x;vT=aB.y+step(.001,abs(aB.z));/* how open a place lies: dark between body and wing, under the body, where the covert feathers cover the long ones */vO=(aB.x>0.?mix(.45,1.,smoothstep(.03,.12,aB.x))*(aB.y>0.?mix(.62,1.,smoothstep(0.,.35,aB.y)):1.):mix(.52,1.,smoothstep(-.055,.035,aP.y)));vA=uVP*vec4(vP,1.);vB=uPVP*vec4(turn(q*iC.w)+iC.xyz,1.);gl_Position=vA;}`;
const FS=`in vec3 vP,vN,vC;in vec4 vA,vB;flat in float vS;in float vT,vO;
void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN),v=normalize(uEye-vP);if(!gl_FrontFacing&&dot(n,v)<0.)n=-n;vec4 m=cmap(vP.xz);float hg=vP.y-m.x,kind=fract(vS*3.7);int k=int(vC.z+.5);
 // white birds, grey ones with bars, white ones with grey wings
 vec3 white=vec3(.66,.65,.63),grey=vec3(.27,.285,.32),al;float g=vC.x*(kind<.34?.10:kind<.70?1.:.62),dk=vC.y*(kind<.34?.10:kind<.70?1.:.75);
 al=mix(white,grey,g);if(kind>=.34&&kind<.70)al=mix(al,grey*.92,.55);al=mix(al,vec3(.045,.047,.055),dk);
 if(k==1){float f=pow(1.-abs(dot(n,v)),1.5);vec3 sh=mix(vec3(.06,.16,.11),vec3(.20,.09,.19),smoothstep(.15,.75,f));al=mix(al,sh+.04,kind<.34?.06:kind<.70?.80:.30);}
 if(k==2)al=vec3(.10,.085,.085);if(k==3)al=vec3(.50,.14,.03);if(k==4)al=vec3(.48,.13,.11);if(k==5)al=vec3(.55,.53,.50);
 vec3 warm=lampsAt(vP.xz)*exp(-max(hg-4.,0.)*.10)+vec3(.20,.13,.065)*smoothstep(.2,.7,m.w);
 vec3 li=clight(n,m.w*.30,hg)*1.1+warm*(.42+.75*max(0.,-n.y)+.25*max(0.,dot(n,v)))+vec3(.045,.055,.085);
 li+=(warm*.55+vec3(.04,.06,.11))*vT*(1.-dk)*.8;    // light through the spread feathers
 li*=mix(1.,vO,.85);vec3 c=al*li;c+=vO*pow(1.-max(dot(n,v),0.),4.)*(csky(reflect(-v,n))*.05);if(k==3)c+=.10*pow(max(0.,dot(reflect(-v,n),normalize(vec3(.3,.8,.4)))),12.);
 o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
// instances: place, turn; pitch, roll, phase, strength of the beat; place before, size; chance, phase before, spread of the tail, turn of the head
class Flock{constructor(g,max){this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.STATIC_DRAW);
  [3,3,3,4].reduce((o,s,l)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,52,o*4);return o+s;},0);this.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);this.d=new Float32Array(max*16);gl.bufferData(gl.ARRAY_BUFFER,this.d.byteLength,gl.DYNAMIC_DRAW);
  for(let k=0;k<4;k++){const l=4+k;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,64,k*16);gl.vertexAttribDivisor(l,1);}const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.I),gl.STATIC_DRAW);this.ni=g.I.length;this.max=max;this.n=0;gl.bindVertexArray(null);}
 add(...a){if(this.n>=this.max)return;this.d.set(a,this.n*16);this.n++;}
 draw(){if(!this.n)return;gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.d,0,this.n*16);gl.drawElementsInstanced(gl.TRIANGLES,this.ni,gl.UNSIGNED_INT,0,this.n);}}
// ---- the flock that bursts up from the walking street as she comes: t seconds after the first bird leaves the ground
const N=38,X0=60;
const way=(i,t,gr)=>{const h=(i*.6180)%1,h2=(i*.4142)%1,h3=(i*.7549)%1,s=i%2?1:-1,u=max(0,t-.75*h),e=1-Math.exp(-u/.9),run=u-.9*e,rise=u-.22*(1-Math.exp(-u/.22)),top=30+9*h2,y=7.2*rise*(1+.22*h3);
 // up and away from her, then the flock bends round over the street and climbs over the roofs
 return[X0+s*(1.0+3.0*h)+s*(1.6+1.6*h2)*e+2.4*sin(u*1.15+h3*2.2)*sstep(.5,2.2,u)*(1+.25*u),gr+top*(1-Math.exp(-y/top*1.05))+.35*sin(u*2.3+i)*e,951+15*h2-(3.2+7.5*h3)*run,u];};
// everything about bird i at time t: place, turn, pitch, roll, phase, strength
const fly_=(i,t,gr)=>{const d=.04,p=way(i,t,gr),a=way(i,t-d,gr),b=way(i,t+d,gr),v=V.mul(V.sub(b.slice(0,3),a.slice(0,3)),1/(2*d)),A=V.mul(V.add(V.sub(b.slice(0,3),V.mul(p.slice(0,3),2)),a.slice(0,3)),1/(d*d)),sp=Math.hypot(v[0],v[2]),yaw=Math.atan2(v[0],v[2]),lat=(A[0]*v[2]-A[2]*v[0])/(sp||1),u=p[3],q=(i*.37)%1;
 const glide=sstep(.55,.85,sin(u*1.9+i*2.4))*sstep(1.5,2.3,u),fr=7.2-1.4*sstep(.6,2.2,u);
 return{p,yaw,pitch:clamp(Math.atan2(v[1],sp+1.5)*.55+.30*(1-sstep(.2,1.4,u)),-.4,.95),roll:clamp(-lat*.075,-.9,.9),ph:2*PI*(fr*u+q),amp:mix(1.12,.80,sstep(.4,1.8,u))*(1-.90*glide),spread:mix(.66,.26,sstep(.2,1.6,u)),u};};
let pr=null;
return{fly,sit,VS,FS,Flock,N,fly_,prog:()=>pr||(pr=new Prog('cbird',CITYFS+CLITE.GLSL+FS,CITYVS+VS))};})();
