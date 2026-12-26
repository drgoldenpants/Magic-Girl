// ---------- the city: cats. The body is blended from round shapes (haunches, chest, neck, cheeks, legs, tail) and turned into one smooth skin when the city is set up;
// one cat sits, one walks. In the vertex shader the head turns, the tail swings, the legs step. Coats are drawn in the fragment shader ----------
const CCAT=(()=>{
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;};
const ell=(p,c,r)=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],k0=Math.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2),k1=Math.sqrt((x/r[0]/r[0])**2+(y/r[1]/r[1])**2+(z/r[2]/r[2])**2);return k1<1e-9?-min(...r):k0*(k0-1)/k1;};
const cap=(p,a,b,ra,rb)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],q=[p[0]-a[0],p[1]-a[1],p[2]-a[2]],t=clamp((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]),0,1);return Math.hypot(q[0]-d[0]*t,q[1]-d[1]*t,q[2]-d[2]*t)-(ra+(rb-ra)*t);};
const chain=(p,P,R)=>{let d=1e9;for(let i=0;i+1<P.length;i++)d=min(d,cap(p,P[i],P[i+1],R[i],R[i+1]));return d;};
// the skin of a blended shape: one corner per cell that the surface crosses (surface nets), normals from the slope of the shape
const skin=(f,lo,hi,h,out,extra)=>{const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=n,F=new Float32Array(nx*ny*nz),P=(i,j,k)=>[lo[0]+i*h,lo[1]+j*h,lo[2]+k*h];for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[(k*ny+j)*nx+i]=f(P(i,j,k));
 const id=new Int32Array(nx*ny*nz).fill(-1),at=(i,j,k)=>(k*ny+j)*nx+i;for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,x=0,y=0,z=0;const E=(a,b,c0,c1)=>{const u=F[at(i+a[0],j+a[1],k+a[2])],v=F[at(i+b[0],j+b[1],k+b[2])];if((u<0)!==(v<0)){const t=u/(u-v);x+=a[0]+(b[0]-a[0])*t;y+=a[1]+(b[1]-a[1])*t;z+=a[2]+(b[2]-a[2])*t;c++;}};
   for(const a of[0,1])for(const b of[0,1]){E([0,a,b],[1,a,b]);E([a,0,b],[a,1,b]);E([a,b,0],[a,b,1]);}
   if(c){const p=[lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h],e=h*.35,g=V.norm([f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])]);id[at(i,j,k)]=out.v.length/13;out.v.push(...p,...g,...extra(p));}}
 const Q=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?out.I.push(a,c,b,a,d,c):out.I.push(a,b,c,a,c,d);};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const u=F[at(i,j,k)]<0;if(u!==F[at(i+1,j,k)]<0)Q(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],!u);if(u!==F[at(i,j+1,k)]<0)Q(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],!u);if(u!==F[at(i,j,k+1)]<0)Q(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],!u);}};
// the head, its middle at the origin, looks along +z
const headF=p=>{const q=[abs(p[0]),p[1],p[2]];let d=ell(q,[0,.003,-.004],[.051,.045,.052]);d=smin(d,ell(q,[.026,-.014,.018],[.027,.023,.027]),.018);d=smin(d,ell(q,[0,-.016,.043],[.0195,.0150,.0185]),.014);d=smin(d,ell(q,[.0095,-.0205,.0475],[.0125,.0098,.0115]),.006);d=smin(d,ell(q,[0,-.0305,.036],[.012,.009,.013]),.010);
 d=smin(d,ell(q,[0,.012,.040],[.013,.012,.016]),.016);
 // ears: thin at the edge, hollow in front
 const a=[.031,.034,-.008],b=[.0435,.080,-.012],t=clamp(((q[0]-a[0])*(b[0]-a[0])+(q[1]-a[1])*(b[1]-a[1]))/((b[0]-a[0])**2+(b[1]-a[1])**2),0,1),ex=(q[0]-a[0]-(b[0]-a[0])*t),ey=(q[1]-a[1]-(b[1]-a[1])*t),ez=(q[2]-a[2]-(b[2]-a[2])*t)/.42,ear=(Math.hypot(ex,ey,ez)-mix(.0225,.0022,t))*.6,hol=ell(q,[.0365,.052,.003],[.0125,.021,.0085]);d=smin(d,max(ear,-hol),.007);
 // hollows for the eyes
 return max(d,-(Math.hypot(q[0]-.0205,q[1]-.0035,q[2]-.0465)-.0098));};
const HS=[0,.383,.074],HW=[0,.348,.262];
const eyes=(g,H)=>{for(const s of[-1,1]){const c=[s*.0203+H[0],.0033+H[1],.0398+H[2]],r=.0116,o=g.v.length/13,n=10;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const a=(i/n-.5)*PI*.92,b=(j/n-.5)*PI*.92,d=[sin(a)*cos(b),sin(b),cos(a)*cos(b)];g.v.push(c[0]+d[0]*r,c[1]+d[1]*r,c[2]+d[2]*r,...d,2,d[0],d[1],0,0,0,1);}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=o+j*(n+1)+i;g.I.push(q,q+1,q+n+2,q,q+n+2,q+n+1);}}};
// colour slot of the vertex: x kind (0 fur of the body, 1 fur of the head, 2 eye), y z the place on the eye
const TS=[[.012,.030,-.150],[.052,.022,-.172],[.104,.019,-.140],[.132,.018,-.070],[.128,.017,.005],[.103,.017,.062],[.082,.018,.085]],TR=[.021,.020,.019,.018,.0165,.015,.010];
const sit=()=>{const g={v:[],I:[]},f=p=>{const q=[abs(p[0]),p[1],p[2]];let d=ell(q,[0,.088,-.060],[.080,.086,.096]);d=smin(d,cap(q,[0,.105,-.050],[0,.238,.032],.082,.058),.05);d=smin(d,ell(q,[.060,.074,-.018],[.041,.068,.084]),.022);d=smin(d,ell(q,[0,.215,.050],[.054,.066,.048]),.035);d=smin(d,cap(q,[0,.262,.044],[0,.345,.062],.050,.040),.03);
   d=smin(d,cap(q,[.036,.200,.056],[.033,.030,.076],.030,.0165),.020);d=smin(d,ell(q,[.0335,.0145,.092],[.0205,.0150,.030]),.010);d=smin(d,ell(q,[.074,.0145,.052],[.0205,.0145,.045]),.012);d=smin(d,chain(p,TS,TR),.012);return max(d,-p[1]);};
 const T=p=>{let b=0,e=1e9;for(let i=0;i<TS.length;i++){const l=Math.hypot(p[0]-TS[i][0],p[1]-TS[i][1],p[2]-TS[i][2]);if(l<e){e=l;b=i;}}return p[0]>.02&&p[1]<.045&&chain(p,TS,TR)<.004?b/(TS.length-1):0;};
 skin(f,[-.14,-.011,-.21],[.17,.36,.14],.0112,g,p=>[0,0,0,0,0,T(p),sstep(.285,.335,p[1])]);
 skin(p=>headF([p[0]-HS[0],p[1]-HS[1],p[2]-HS[2]]),[-.062,.325,.004],[.062,.475,.146],.0058,g,p=>[1,0,0,0,0,0,1]);eyes(g,HS);return g;};
const LEG=[[.040,.205,.135],[.040,.128,.112],[.038,.052,.136],[.038,.015,.152]],HIN=[[.046,.215,-.130],[.049,.135,-.082],[.045,.088,-.166],[.043,.015,-.140]],TW=[[0,.262,-.205],[0,.300,-.255],[0,.365,-.288],[0,.430,-.284],[0,.480,-.256],[0,.500,-.226]];
const walk=()=>{const g={v:[],I:[]},R=[.0195,.0185,.0170,.0155,.0140,.0090],f=p=>{const q=[abs(p[0]),p[1],p[2]];let d=ell(q,[0,.226,.115],[.052,.072,.080]);d=smin(d,ell(q,[0,.228,-.010],[.050,.060,.120]),.05);d=smin(d,ell(q,[0,.236,-.130],[.053,.067,.082]),.05);d=smin(d,cap(q,[0,.255,.160],[0,.325,.235],.047,.037),.035);
   const leg=(P,r)=>{let e=cap(q,P[0],P[1],r[0],r[1]);e=smin(e,cap(q,P[1],P[2],r[1],r[2]),.012);e=smin(e,cap(q,P[2],P[3],r[2],r[3]),.010);return smin(e,ell(q,[P[3][0],.0135,P[3][2]+.012],[.0185,.0140,.027]),.010);};
   d=smin(d,leg(LEG,[.033,.0215,.0145,.0140]),.022);d=smin(d,leg(HIN,[.048,.031,.0150,.0145]),.024);d=smin(d,chain(p,TW,R),.016);return max(d,-p[1]);};
 const T=p=>{if(p[2]>-.196||p[1]<.235)return 0;let b=0,e=1e9;for(let i=0;i+1<TW.length;i++)for(let j=0;j<=4;j++){const a=V.mix(TW[i],TW[i+1],j/4),l=Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]);if(l<e){e=l;b=(i+j/4)/(TW.length-1);}}return b;};
 // which leg: 1 left front, 2 right front, 3 left hind, 4 right hind; how much it follows
 skin(f,[-.085,-.011,-.33],[.085,.53,.30],.0112,g,p=>{const w=max((1-sstep(.150,.225,p[1]))*(p[2]>0?1-sstep(.035,.085,abs(p[2]-.128)):1-sstep(.050,.095,abs(p[2]+.118))),1-sstep(.120,.158,p[1]));return[0,0,0,w>0&&p[2]>-.215?(p[2]>0?0:2)+(p[0]<0?1:2):0,w,T(p),sstep(.195,.245,p[2])];});
 skin(p=>headF([p[0]-HW[0],p[1]-HW[1],p[2]-HW[2]]),[-.062,.29,.192],[.062,.44,.334],.0058,g,p=>[1,0,0,0,0,0,1]);eyes(g,HW);return g;};
const VS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec4 aB;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec4 iC;layout(location=7)in vec4 iD;uniform float uWalk;
out vec3 vP,vN,vC,vO;out vec4 vA,vB;flat out float vS;
void rx(inout vec3 p,inout vec3 n,vec2 o,float a){float c=cos(a),s=sin(a);p.yz-=o;p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z)+o;n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
// ph: steps, tl: swing of the tail, look: turn and nod of the head
void pose(inout vec3 p,inout vec3 n,float ph,float tl,vec2 look){
 if(uWalk>.5){if(aB.x>.5){int k=int(aB.x+.5);float a=6.2832*(ph+(k==1?.25:k==2?.75:k==3?.0:.5)),sw=sin(a),lift=max(0.,cos(a));bool fr=k<3;vec2 h=fr?vec2(.205,.135):vec2(.215,-.130),kn=fr?vec2(.052,.136):vec2(.088,-.166);
   p.x*=mix(1.,.38,iD.z*smoothstep(.2,.0,p.y));    // on a rail one paw goes before the other
   rx(p,n,kn,(fr?1.:-.55)*.85*lift*smoothstep(kn.x+.03,kn.x-.01,aP.y));rx(p,n,h,(-.40*sw+(fr?-.22:.10)*lift)*aB.y);}
  p.y+=.0035*sin(12.566*ph)*(1.-aB.y*step(.5,aB.x));p.x+=.006*sin(6.2832*ph+p.z*9.)*(1.-aB.y*step(.5,aB.x));
  if(aB.z>0.){float t=aB.z;p.x+=(sin(tl+t*2.6)*.075+sin(tl*1.7+t*4.)*.02)*t*t;}}
 else if(aB.z>0.){float t=smoothstep(.45,1.,aB.z);p.y+=max(0.,sin(tl))*.030*t*t;p.x+=sin(tl*1.3)*.022*t;}
 if(aB.w>0.){vec3 o=uWalk>.5?vec3(0.,.315,.215):vec3(0.,.335,.056);rx(p,n,o.yz,-look.y*aB.w);float c=cos(look.x*aB.w),s=sin(look.x*aB.w);p-=o;p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);p+=o;}}
vec3 turn(vec3 p){float c=cos(iA.w),s=sin(iA.w);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
void main(){vec3 p=aP,n=aN,q=aP,u=aN;pose(p,n,iB.y,iD.x,iB.zw);pose(q,u,iD.w,iD.y,iB.zw);vP=turn(p*iB.x)+iA.xyz;vN=turn(n);vC=aC;vO=aP;vS=iC.w;vA=uVP*vec4(vP,1.);vB=uPVP*vec4(turn(q*iB.x)+iC.xyz,1.);gl_Position=vA;}`;
const FS=`in vec3 vP,vN,vC,vO;in vec4 vA,vB;flat in float vS;uniform float uWalk;
void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN),v=normalize(uEye-vP);vec4 m=cmap(vP.xz);float hg=vP.y-m.x,fw=length(fwidth(vO));int k=int(vC.x+.5),coat=int(fract(vS)*6.99);vec3 al;
 vec3 warm=lampsAt(vP.xz)*exp(-max(hg-4.,0.)*.10)+vec3(.24,.155,.08)*smoothstep(.2,.7,m.w),li=clight(n,m.w*.30,hg)*1.1+warm*(.50+.55*max(0.,-n.y)+.35*max(0.,dot(n,v)))+vec3(.045,.055,.085);
 if(k==2){vec2 q=vC.yz;float r=length(q),pu=1.-smoothstep(.0,.10,length(q*vec2(1.9,.62))-.36);vec3 ir=coat==1?vec3(.42,.30,.05):coat==2?vec3(.12,.34,.42):vec3(.36,.42,.06);al=mix(ir*(1.35-.6*r),vec3(.004),pu);al=mix(al,vec3(.01),smoothstep(.72,.92,r));
  vec3 c=al*(li+.25);vec3 h=reflect(-v,n);c+=(csky(vec3(h.x,abs(h.y)+.1,h.z))*.12+warm*.25)*(.04+.96*pow(1.-max(dot(n,v),0.),5.));c+=vec3(1.3,1.1,.8)*smoothstep(.93,.985,dot(h,normalize(vec3(.25,.75,.35))));o=vec4(cair(c,vP),1.);vel=velo(vA,vB);return;}
 vec3 H=uWalk>.5?vec3(0.,.348,.262):vec3(0.,.383,.074),q=vO-H;float ax=abs(q.x);bool head=k==1;
 float fur=mix(n2(vec2(vO.x*260.+vO.z*90.,vO.y*140.+vO.z*170.)),.5,smoothstep(.002,.008,fw))-.5;
 float up=uWalk>.5?vO.y-.225:vO.y*.6-vO.z*.9-.02,belly=uWalk>.5?smoothstep(.205,.165,vO.y)*step(-.2,vO.z):smoothstep(.02,.055,vO.z)*smoothstep(.30,.24,vO.y);
 float bib=head?smoothstep(.004,-.014,q.y+ax*.25)*smoothstep(.012,.032,q.z):smoothstep(.015,.045,vO.z-(uWalk>.5?.13:.0))*smoothstep(.034,.018,abs(vO.x))*smoothstep(.05,.10,vO.y),socks=smoothstep(.050,.030,vO.y)*(uWalk>.5?1.:step(.02,vO.z));
 float wob=n2(vec2(vO.x*14.+3.,vO.y*18.+vO.z*11.)),st=head?sin(ax*330.+q.y*60.)*smoothstep(.012,.03,q.y)+sin((q.y+ax*.5)*260.)*smoothstep(.02,.04,ax)*step(q.y,.02):sin((uWalk>.5?vO.z*1.:vO.y*.8-vO.z*.35)*150.+wob*5.+abs(vO.x)*30.);
 st=mix(smoothstep(.0,.75,st),.4,smoothstep(.004,.014,fw));
 if(coat==0)al=vec3(.020,.018,.021);                                                                     // black
 else if(coat==1)al=mix(vec3(.50,.25,.085),vec3(.33,.125,.030),st);                                      // ginger
 else if(coat==2)al=vec3(.60,.58,.54);                                                                   // white
 else if(coat==3)al=mix(vec3(.25,.215,.17),vec3(.055,.048,.042),st);                                     // tabby
 else if(coat==4)al=vec3(.022,.020,.023);                                                                // black with a white bib and socks
 else if(coat==5){float a=n2(vec2(vO.x*17.+vO.y*9.,vO.z*15.-vO.y*11.)+5.);float b=n2(vec2(vO.x*13.-vO.y*6.,vO.z*10.+vO.y*8.)+23.);al=mix(vec3(.60,.57,.52),mix(vec3(.42,.18,.05),vec3(.035,.031,.032),smoothstep(.47,.53,b)),smoothstep(.49,.54,a));}   // three colours
 else al=vec3(.135,.140,.155);                                                                           // blue grey
 if(coat==4)al=mix(al,vec3(.58,.56,.52),clamp(max(bib,socks),0.,1.));if(coat==1||coat==3)al=mix(al,vec3(.52,.46,.38),clamp(max(bib,socks*.7)*.75+belly*.35,0.,1.));
 if(head){float in_=smoothstep(.040,.050,q.y)*smoothstep(-.010,-.002,q.z)*smoothstep(.0125,.006,abs(ax-.037+max(q.y-.05,0.)*-.15));al=mix(al,vec3(.36,.17,.14),in_*.7);   // the inside of the ears
  float nose=1.-smoothstep(.0040,.0060,length((q-vec3(0.,-.0085,.0605))*vec3(.9,1.25,.6)));al=mix(al,coat==0||coat==4?vec3(.035,.025,.026):vec3(.40,.16,.14),nose);
  float mouth=smoothstep(.0016,.0006,abs(q.x))*step(q.y,-.012)*step(-.026,q.y)*step(.045,q.z);al*=1.-.6*mouth*(1.-smoothstep(.0015,.004,fw));}
 al*=1.+.55*fur;vec3 c=al*li;float rim=pow(1.-max(dot(n,v),0.),2.6);c+=rim*(al*.9+.018)*(warm*.9+vec3(.10,.13,.20));     // light in the hair at the edge
 c*=.72+.28*smoothstep(0.,.07,vO.y);o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
// instances: place, turn; size, steps, head turn, head nod; place before, coat; tail, tail before, on a rail, steps before
let pr=null;
// ---- cats on the balcony rails beside her way (the house on the left, z 927-957): one walks along the rail as she flies past, one sits a floor higher and looks after her, one lies in wait further on
let RL=null;const rails=()=>RL||(RL=(()=>{const L=CITY.plan().lots.filter(q=>q.bal&&q.bal.length&&q.x<60&&q.x>20&&q.z>930&&q.z<960)[0];if(!L)return[];const g=CITY.H(...CITY.EX),s=Math.sign(sin(L.rot)),on=h=>{const b=L.bal.reduce((a,b)=>abs(L.y+b[0]-g-h)<abs(L.y+a[0]-g-h)?b:a);return[L.x+s*(L.d/2+b[1]*.95),L.y+b[0]+1.02];};
 return[{walk:1,at:on(16.9),z:950.6,v:-.62,coat:.22,f0:4115,s:1.05},{at:on(19.9),z:943.2,coat:.06,s:1.0,side:s},{at:on(13.9),z:938.5,coat:.50,s:1.0,side:s},{walk:1,at:on(11.0),z:931.0,v:.55,coat:.94,f0:4150,s:1.0}];})());
const onRails=(K,f,t,tp,her,vis)=>{for(const q of rails()){const[x,y]=q.at;if(q.walk){const go=f=>{const u=(f-q.f0)/30;return q.v*(u+.35*sin(u*.9));},a=go(f),b=go(f-.36),z=q.z+a;if(!vis([x,y+.3,z],1))continue;const d=V.sub(her,[x,y+.3,z]),yw=q.v<0?PI:0,lk=Math.atan2(sin(Math.atan2(d[0],d[2])-yw),cos(Math.atan2(d[0],d[2])-yw));K.walk.add(x,y,z,yw, q.s,a/q.v*1.72,clamp(lk,-.9,.9)*(.35+.65*sstep(.2,.8,sin(t*.7+q.coat*9))),.04, x,y,q.z+b,q.coat, t*1.5,tp*1.5,1,b/q.v*1.72);}
  else{if(!vis([x,y+.3,q.z],1))continue;const d=V.sub(her,[x,y+.35,q.z]),base=q.side*PI/2*.8,lk=Math.atan2(sin(Math.atan2(d[0],d[2])-base),cos(Math.atan2(d[0],d[2])-base));K.sit.add(x-.02*q.side,y,q.z,base, q.s,0,clamp(lk,-1.25,1.25),clamp(Math.atan2(d[1],Math.hypot(d[0],d[2])),-.4,.5), x-.02*q.side,y,q.z,q.coat, t*(1+q.coat),tp*(1+q.coat),0,0);}}};
return{rails,onRails,sit,walk,VS,FS,prog:()=>pr||(pr=new Prog('ccat',CITYFS+CLITE.GLSL+FS,CITYVS+VS))};})();
