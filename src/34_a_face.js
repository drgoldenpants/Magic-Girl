// ---------- the one flight, the dive: the rock faces and what holds them together (never in the first film) ----------
// One material for the big cliff, the flanks of the spur and the saddle between them: beds that run level through all of
// them (their place is the height in metres), cleft by upright joints, ledges with grass, wet streaks, surf at the foot.
const G_FACE_VS=`float fh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float fv(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1,0,0)),f.x),mix(fh(i+vec3(0,1,0)),fh(i+vec3(1,1,0)),f.x),f.y),mix(mix(fh(i+vec3(0,0,1)),fh(i+vec3(1,0,1)),f.x),mix(fh(i+vec3(0,1,1)),fh(i+vec3(1,1,1)),f.x),f.y),f.z);}
// how far a face stands out at p: hard beds as ledges, buttresses and chimneys (moved by place only, the sheets stay closed)
float faceOut(vec3 p){float y=p.y+2.5*(fv(p*vec3(.03,.02,.03))-.5)*2.,b=y/7.5,i=floor(b),f=b-i;
 float hard=mix(fh(vec3(i,3.,1.)),fh(vec3(i+1.,3.,1.)),smoothstep(.82,1.,f));
 float col=fv(vec3(p.x*.11,p.y*.015,p.z*.11)+7.),block=fv(p*vec3(.2,.14,.2)+19.);
 return (hard-.5)*4.2+(col-.5)*6.+(block-.5)*2.4;}
`;
const G_FACE_FS=`
vec3 faceRock(vec3 p,vec3 g,vec3 sn,float px,float ds,float bare){
 vec3 w=vec3(n3(p*.045),n3(p*.045+9.),n3(p*.045+19.))-.5;
 float y=p.y+9.*w.y+5.*(n3(p*vec3(.018,.05,.018)+77.)-.5)+1.8*(n3(p*.19+3.)-.5)+.07*(p.x-p.z*.6);
 float B=y/7.5,bi=floor(B),bf=B-bi,S=y/1.7,si=floor(S),sf=S-si;
 float fb=smoothstep(.2,.6,px/1.7*1.6),fB=smoothstep(.2,.6,px/7.5*1.6);
 float h1=h12(ivec2(int(bi),17)),h2=h12(ivec2(int(si),53));
 // upright joints: blocks of uneven width, shifted from bed to bed
 float a=(p.x*.8+p.z*.6)+4.*w.x+h1*9.,c=(p.z*.8-p.x*.6)+4.*w.z+h1*5.;
 float j1=abs(n3(vec3(a*.30,y*.045,c*.30))*2.-1.),j2=abs(n3(vec3(a*1.1,y*.16,c*1.1)+4.)*2.-1.);
 float cleft=smoothstep(.13,.0,j1)*smoothstep(.40,.66,n3(p*.11+91.)),crack=smoothstep(.10,.0,j2)*smoothstep(.42,.68,n3(p*.33+23.))*(1.-smoothstep(.15,.5,px));
 vec3 st=mix(vec3(52.,58.,66.),vec3(128.,118.,102.),smoothstep(.1,.9,h1*.6+.7*n3(p*.06+31.)-.15));
 st*=mix(1.,.72+.56*h2,1.-fb)*(.82+.36*n3(p*.45+11.))*(1.+(1.-smoothstep(.1,.4,px))*.3*(n3(p*1.9)-.5));
 // relief: every bed has a lit lip and throws a shadow on the one below
 float lip=mix(smoothstep(.74,.97,bf),.14,fB),under=mix(smoothstep(.22,.0,bf),.11,fB),lip2=mix(smoothstep(.70,.95,sf),.15,fb),und2=mix(smoothstep(.25,.0,sf),.12,fb);
 vec3 gr=vec3(0.);float e=max(.5,px*1.5),H0=n3(p*.28)+.35*n3(p*.9)*(1.-smoothstep(.2,.6,px));
 for(int k=0;k<3;k++){vec3 q=p+(k==0?vec3(e,0.,0.):k==1?vec3(0.,e,0.):vec3(0.,0.,e));gr[k]=(n3(q*.28)+.35*n3(q*.9)*(1.-smoothstep(.2,.6,px))-H0)/e;}
 vec3 nb=normalize(mix(g,sn,.4));vec3 nn=normalize(nb-2.6*(gr-nb*dot(gr,nb)));
 float sun=max(0.,dot(nn,uSunD)),sky=.5+.5*nn.y;
 vec3 col=D(st.r,st.g,st.b)*(vec3(.50,.62,.80)*(.55+.45*sky)+vec3(1.65,1.40,1.08)*sun);
 col*=.80+.45*n3(p*.028+5.);
 col*=(1.+.55*lip+.28*lip2)*(1.-.52*under-.32*und2)*(1.-.62*cleft)*(1.-.40*crack);
 // wet streaks running down from the ledges, dark and glossy
 float wt=smoothstep(.56,.74,n3(vec3(a*.42,p.y*.022,c*.42)+41.))*smoothstep(.2,.8,n3(vec3(a*1.5,p.y*.05,c*1.5)));
 col*=1.-.45*wt;col+=wt*D(90.,120.,150.)*pow(max(0.,dot(reflect(normalize(p-uEye),nn),uSunD)),10.)*.5;
 // grass and moss on the ledges and in the upper clefts
 float gn=n3(p*vec3(.09,.05,.09)+61.)+.35*(n3(p*.5)-.5)+.25*(n3(p*1.7)-.5)*(1.-smoothstep(.15,.45,px));
 float gm=max(smoothstep(.80,.93,bf)*smoothstep(.42,.60,gn),smoothstep(.66,.78,gn)*smoothstep(8.,40.,p.y))*smoothstep(4.,10.,p.y);
 gm=max(gm,smoothstep(.55,.85,nn.y)*smoothstep(.48,.66,gn)*smoothstep(4.,9.,p.y));
 gm*=(.75+.5*n3(p*2.2+7.))*(1.-.7*bare*smoothstep(.35,.62,n3(p*.11+37.)));
 col*=1.+bare*.45;
 // where the ground lies flat: scree, stone by stone
 float sc=smoothstep(.45,.75,nn.y)*(1.-smoothstep(.25,.8,px));
 if(sc>0.){float s1=n3(p*1.15+13.),s2=n3(p*2.7+3.);col*=1.+sc*((s1-.5)*.9+(s2-.5)*.5-.45*smoothstep(.10,.0,abs(s1-.5)));}
 vec3 gc=mix(vec3(36.,56.,14.),vec3(112.,128.,38.),n3(p*.8+5.)*.6+.4*n3(p*2.9)*(1.-smoothstep(.1,.35,px)));
 col=mix(col,D(gc.r,gc.g,gc.b)*(.42*sky+.78*sun+.14),gm);
 // the foot: black and wet, surf beating on it
 // close to the lens: darker stone, broken small, thin joints and grit that the speed draws into streaks
 float nr=smoothstep(80.,25.,ds);
 if(nr>0.){float m1=n3(p*vec3(.9,1.6,.9)+43.),m2=n3(p*vec3(2.6,3.8,2.6)+7.),m3=n3(p*vec3(.5,.9,.5)+w*4.);
  col*=1.-.38*nr;col*=1.+nr*((m1-.5)*.9+(m2-.5)*.6*(1.-smoothstep(.12,.4,px))-.55*smoothstep(.09,.0,abs(m3-.5))-.35*smoothstep(.07,.0,abs(m1-.5)));}
 float wet=smoothstep(7.,1.5,p.y+4.*w.x);col*=mix(1.,.42,wet);
 float su=1.3*sin(uT*1.7+p.x*.13+p.z*.11),fy=p.y+2.2*(n3(vec3(p.xz*.35,uT*.6))-.5)+1.0*(n3(vec3(p.xz*1.2,uT))-.5);
 float fo=smoothstep(2.8+.7*su,.6,fy)*smoothstep(.2,.6,n3(vec3(p.xz*.8,uT))+.5*smoothstep(2.,.2,fy));
 fo*=mix(1.,.6*smoothstep(.45,.70,n3(vec3(p.xz*2.4,uT*1.8))*.6+n3(vec3(p.xz*6.,uT*2.4))*.4),smoothstep(90.,35.,ds));
 return mix(col,D(214.,228.,232.),fo*.9);}
`;
// the saddle: from the flank of the spur across to the big cliff, falling on both sides as scree to the water; kept south
// of the gully she dives into
function faceSaddle(spur){const NX=120,NZ=130,tab=(T,z)=>{let i=0;while(i<T.length-2&&z<T[i+1][0])i++;const a=T[i],b=T[i+1];return mix(a[1],b[1],clamp((z-a[0])/(b[0]-a[0]),0,1));},
  XW=[[12,-184],[-10,-176],[-58,-153],[-111,-132],[-126,-122]],XS=[[12,4],[-30,-20],[-57,-32],[-74,-46],[-93,-60],[-112,-72],[-126,-80]],
  HT=[[12,-6],[-4,24],[-22,52],[-52,60],[-74,40],[-92,20],[-106,3],[-120,-8]],
  h=(x,z,u)=>{const top=tab(HT,z),sag=sin(PI*u),ridge=abs(noise1(z*.11+x*.025+3)),gul=abs(noise1(x*.13+z*.05+11));
   return top*mix(.85,1.15,u)-13*sag+(9*noise1(x*.045+9*noise1(z*.03+5))*noise1(z*.052+17)+5*ridge+4.5*noise1(x*.17+z*.09)*noise1(z*.21-x*.07+29)-4*(1-gul))*sstep(-8,8,top);},
  at=(i,j)=>{const z=mix(12,-124,j/(NZ-1)),u=i/(NX-1),x=mix(tab(XW,z),tab(XS,z),u);return[x,h(x,z,u),z];},v=new Float32Array(NX*NZ*12),ix=[];
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const p=at(i,j),du=V.sub(at(min(i+1,NX-1),j),at(max(i-1,0),j)),dv=V.sub(at(i,min(j+1,NZ-1)),at(i,max(j-1,0)));let n=V.norm(V.cross(du,dv));if(n[1]<0)n=V.mul(n,-1);v.set([...p,...n,0,0,0,0,i/(NX-1),j/(NZ-1)],(j*NX+i)*12);}
 for(let j=0;j<NZ-1;j++)for(let i=0;i<NX-1;i++){const a=j*NX+i,b=a+1,c=a+NX,d=c+1;ix.push(a,b,c,b,d,c);}
 // fallen blocks: along the foot of the spur and down the scree of the saddle
 const R=rng(23),V_=[],base=NX*NZ,foot=[];for(let k=0;k<spur.v.length;k+=12){const y=spur.v[k+1];if(y>-.5&&y<2.5)foot.push([spur.v[k],spur.v[k+2]]);}
 const block=(c,r)=>{const M_=7,N_=9,o=base+V_.length/12,sq=[.7+.7*R(),.45+.5*R(),.7+.7*R()],ph=R()*TAU;for(let j=0;j<M_;j++)for(let i=0;i<N_;i++){const a=i/N_*TAU+ph,b=(j/(M_-1)-.5)*PI,d=[cos(b)*cos(a),sin(b),cos(b)*sin(a)],q=r*(1+.55*noise1(i*7.3+c[0])*(j>0&&j<M_-1?1:0));V_.push(c[0]+d[0]*q*sq[0],c[1]+d[1]*q*sq[1],c[2]+d[2]*q*sq[2],...d,0,0,0,0,0,0);}
  for(let j=0;j<M_-1;j++)for(let i=0;i<N_;i++){const a=o+j*N_+i,b=o+j*N_+(i+1)%N_,cc=a+N_,dd=b+N_;ix.push(a,b,cc,b,dd,cc);}};
 for(let n=0;n<130&&foot.length;n++){const f=foot[floor(R()*foot.length)],x=f[0]+(R()-.3)*9,z=f[1]+(R()-.5)*9,r=.7+3.2*Math.pow(R(),3);if(z<-112)continue;block([x,r*.2-.2,z],r);}
 for(let n=0;n<150;n++){const z=mix(8,-108,R()),u=R(),x=mix(tab(XW,z),tab(XS,z),u),y=h(x,z,u),r=.5+2.4*Math.pow(R(),4);if(y>-1)block([x,y+r*.15,z],r);}
 const all=new Float32Array(v.length+V_.length);all.set(v);all.set(V_,v.length);return new Mesh(all,[3,3,4,2],ix);}
