// ---------- the green field in the one flight: scene K drawn as a photograph with a short exposure ----------
// The land, the light and the drifts of white and yellow flowers are those of 33b_hills.js; here every plant stands on its own as a picture of a real one (33b_i_flora.js), close by dozens of them on every square metre,
// further off fewer and larger ones, and beyond them the ground carries the same colours. The film with cuts never comes here (33b_hills.js draws there as before).
const FIELD=(()=>{const F_={};let K=null,ways=null;
 const mz=z=>z>50?100-z:z<-400?-800-z:z,nz=(x,z,s,o=0)=>noise3(x*s+o,7.3+o,z*s+o)*.65+noise3(x*s*2.3+o+9,3.1,z*s*2.3)*.35;
 // square plots; in each the plants stand in the order of chance, so that the first n of them are an even, thinner stand
 // a plant: place 3 | height (/2), kind, turn, leaning | tint 3 (/2), rank | slope of the ground x, z, mirrored, -
 // n: rows of points; a plant far off needs no bend
 const GEO=(n=4)=>{const M_=F_.geo||=[];if(M_[n])return M_[n];const v=[],I=[];for(let j=0;j<n;j++)for(const x of[-.5,.5])v.push(x,j/(n-1));for(let j=0;j<n-1;j++)I.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindVertexArray(null);const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);return M_[n]={vb,eb,n:I.length};};
 const ST=24;
 class Plot{constructor(size,rows=4){this.size=size;this.G=GEO(rows);this.cells=[];this.buf=new ArrayBuffer(1<<20);this.f=new Float32Array(this.buf);this.b=new Uint8Array(this.buf);this.n=0;}
  open(i,j){this.c={o:this.n,n:0,lo:1e9,hi:-1e9,c:[(i+.5)*this.size,0,(j+.5)*this.size]};}
  add(x,y,z,h,kind,yaw,lean,r,g,b,sx,sz,flip){if((this.n+1)*ST>this.buf.byteLength){const a=new ArrayBuffer(this.buf.byteLength*2);new Uint8Array(a).set(this.b);this.buf=a;this.f=new Float32Array(a);this.b=new Uint8Array(a);}const o=this.n*ST,q=this.b,f=this.f,by=v=>clamp(Math.round(v*255),0,255);f[o/4]=x;f[o/4+1]=y;f[o/4+2]=z;
   q[o+12]=by(h/2);q[o+13]=kind;q[o+14]=by(yaw/TAU-floor(yaw/TAU));q[o+15]=by(lean);q[o+16]=by(r/2);q[o+17]=by(g/2);q[o+18]=by(b/2);q[o+20]=by(sx*.5+.5);q[o+21]=by(sz*.5+.5);q[o+22]=flip?255:0;this.n++;this.c.n++;if(y<this.c.lo)this.c.lo=y;if(y>this.c.hi)this.c.hi=y;}
  close(){const c=this.c;if(!c.n)return;for(let i=0;i<c.n;i++)this.b[(c.o+i)*ST+19]=clamp(Math.round((i+.5)/c.n*255),0,255);c.c[1]=(c.lo+c.hi)/2;c.r=Math.hypot(this.size*.71+.5,(c.hi-c.lo)/2+1);this.cells.push(c);}
  seal(){const g=gl,G=this.G;this.vao=g.createVertexArray();g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,G.vb);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,8,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,G.eb);this.ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.ib);g.bufferData(g.ARRAY_BUFFER,new Uint8Array(this.buf,0,this.n*ST),g.STATIC_DRAW);for(let l=1;l<5;l++){g.enableVertexAttribArray(l);g.vertexAttribDivisor(l,1);}g.bindVertexArray(null);this.buf=this.f=this.b=null;return this;}
  // keep(d): share of the plants that still stand at distance d (the same as in the shader)
  draw(vis,eye,d0,d1,keep){const g=gl,G=this.G;g.bindVertexArray(this.vao);g.bindBuffer(g.ARRAY_BUFFER,this.ib);const S=[];for(const c of this.cells){const d=Math.hypot(c.c[0]-eye[0],c.c[1]-eye[1],c.c[2]-eye[2]);if(d-c.r>d1||d+c.r<d0||!vis(c.c,c.r))continue;S.push([d,c]);}S.sort((a,b)=>a[0]-b[0]);for(const[d,c]of S){const n=min(c.n,Math.ceil(c.n*keep(max(0,d-c.r))*1.04));if(n<1)continue;const o=c.o*ST;g.vertexAttribPointer(1,3,g.FLOAT,false,ST,o);g.vertexAttribPointer(2,4,g.UNSIGNED_BYTE,true,ST,o+12);g.vertexAttribPointer(3,4,g.UNSIGNED_BYTE,true,ST,o+16);g.vertexAttribPointer(4,4,g.UNSIGNED_BYTE,true,ST,o+20);g.drawElementsInstanced(g.TRIANGLES,G.n,g.UNSIGNED_SHORT,0,n);}}}
 // ---- shaders. fwind: gusts that run over the field (0..1); fresh: the green of the far pastures
 const G_F=KGL+`uniform vec4 uWi;uniform vec3 uGr;
// where this land goes over into its neighbour (38m_meld.js): uMe: where the way over begins and its direction, uMw: over how many metres of it, 1: the neighbour is drawn as well (else 0), its length
// ways: along and across that way; meet: share of the flower hill at a place, in broad and narrow tongues; shade: the shadow of the cloud that lies on the way over
uniform vec4 uMe,uMw;uniform float uDp;   // uDp: how much of the flower hill still lies deep behind the hills before it
vec2 ways(vec2 p){vec2 q=p-uMe.xy;return vec2(dot(q,uMe.zw),dot(q,vec2(-uMe.w,uMe.z)));}
float meet(vec2 p){vec2 q=ways(p);float a=textureLod(uNz,q*.0046+.13,0.).r-.5,b=textureLod(uNz,q*vec2(.011,.026)+.71,0.).g-.5;return smoothstep(uMw.x,uMw.y,q.x+.8*max(0.,abs(q.y)-46.)+a*62.+b*36.);}
float shade(vec2 p){if(uMw.w<=0.)return 1.;vec2 q=ways(p);float s=q.x/uMw.w+(textureLod(uNz,q*.0042+.4,0.).r-.5)*.34,k=smoothstep(.10,.36,s)*smoothstep(.92,.66,s)*smoothstep(170.,90.,abs(q.y)+60.*(textureLod(uNz,q*.0026+.2,0.).g-.5));return 1.-.46*k;}
uniform vec4 uBk[3];   // thin clouds over the steep slopes of both hills, where the grass passes closest to the eye: place, radius, how much light they take
float lit(vec2 p){float s=csh(p)*shade(p);for(int i=0;i<3;i++){vec2 b=(p-uBk[i].xy)/max(uBk[i].z,1.);s*=1.-uBk[i].w*exp(-dot(b,b));}return s;}
uniform vec4 uEd;   // edge of the flower hill above the cliff (a place, the direction across it): towards it the rich green goes over into the pale salty grass of the headland
vec3 pale(vec2 p){if(uEd.z==0.&&uEd.w==0.)return vec3(1.);float q=dot(p-uEd.xy,uEd.zw);if(q<-150.)return vec3(1.);q+=26.*(textureLod(uNz,p*.013+.55,0.).r-.5)+9.*(textureLod(uNz,p*.06+.2,0.).g-.5);return exp(smoothstep(-125.,-12.,q)*log(vec3(1.75,1.42,2.1))+smoothstep(-44.,0.,q)*log(vec3(2.05,1.55,2.05)));}   // the second share: where the hill rounds off it turns out of the light, and would be darker than the headland behind it

float fwind(vec2 p){vec2 q=p-uWi.xy;float a=textureLod(uNz,vec2(dot(q,uWi.zw)*.0125,dot(q,vec2(-uWi.w,uWi.z))*.0045),0.).r,b=textureLod(uNz,q*.031+.37,0.).g;return smoothstep(.30,.74,a*.72+b*.28);}
vec3 shine(float s){return mix(vec3(.15,.21,.29),vec3(1.),s);}
// from afar one looks over the grass and the blossoms are lost between its blades: a slope in the distance is green, the flowers come out as she draws near
float bfar(float d){return smoothstep(42.,112.,d);}
`;
 const VS=`#version 300 es
precision highp float;precision highp int;layout(location=0)in vec2 aP;layout(location=1)in vec3 iP;layout(location=2)in vec4 iA;layout(location=3)in vec4 iB;layout(location=4)in vec4 iC;
`+G_F+`uniform vec4 uRc[56],uDm[56],uRng,uHer;uniform vec3 uKp,uAl;uniform vec4 uHzK;uniform float uT;out vec2 vT;out vec3 vC,vL,vW,vE;out vec4 vA,vB,vF;
void main(){float d=distance(iP,uEye),kp=min(1.,pow(uKp.x/max(d,.5),uKp.y)),k=smoothstep(kp*1.03+.004,kp*.86,iB.a)*smoothstep(uRng.x,uRng.x+uRng.z,d)*(1.-smoothstep(uRng.y-uRng.w,uRng.y,d));if(uMw.z>0.){float m=meet(iP.xz),r=.02+.96*fract(iB.a*191.3+iP.x*7.7);if(MEETS)k=0.;}   // each plant belongs to one of the two lands
 if(k<.02){gl_Position=vec4(9.,9.,9.,1.);return;}
 // dm.w: further off a flower stands no higher than the grass around it: its stalk is finer than a point of the picture there, and the head alone would hang in the air
 int t=int(iA.y*255.+.5);vec4 dm=uDm[t],rc=uRc[t];float big=pow(1./kp,uKp.z),S=iA.x*2.*mix(.35,1.,k)*mix(1.,big,.55)*(1.-dm.w*smoothstep(11.,32.,d)),h=dm.z+aP.y*dm.y,u=max(h,0.)*2.,yw=iA.z*6.2831853;vec2 ax=vec2(cos(yw),sin(yw)),q=ax*aP.x*dm.x*iA.x*2.*big*mix(.6,1.,k),sl=(iC.xy-.5)*2.;{float sn=length(sl);q/=1.+1.5*max(0.,sn-.35);sl*=min(1.,.75/max(sn,.01));}   // on steep ground a clump is narrow, else it would be drawn out along the slope
 // close to the lens nothing stands up to the height of the eye: a single stalk before the sky or before her would be there for one picture only
 {float lo=uEye.y-iP.y,m=S*max(dm.y+dm.z,.05),e=mix(1.,min(1.,max(lo-.14,.12)/m),smoothstep(15.,7.,d)*smoothstep(-.05,.40,lo));S*=e;q*=sqrt(e);}
 float g=fwind(iP.xz),ph=iB.a*40.+dot(iP.xz,vec2(1.7,2.3));vec2 b=uWi.zw*((g-.18)*.20+.022*(.4+g)*sin(uT*7.3+ph))+vec2(-ax.y,ax.x)*((iA.w-.5)*.42+.02*sin(uT*5.1+ph*1.7));
 vec2 r=iP.xz-uHer.xy;float rl=length(r),w=uHer.w*exp(-rl*rl*.55);b+=r*w*(.30+.05*sin(uT*31.+ph));   // under her the grass parts and trembles; softly, or a plant would be thrown from one side to the other while the picture is taken
 float bl=length(b),lim=.62;b*=min(1.,lim/max(bl,1e-4));vec3 p=iP+vec3(q.x+b.x*u*u*.5*S,h*S*(1.-.30*min(bl,lim)*u)+dot(q,sl),q.y+b.y*u*u*.5*S);
 vT=rc.xy+rc.zw*vec2(iC.z>.5?.5-aP.x:.5+aP.x,aP.y);vW=p;vF=vec4(mix(1.12,uAl.z,smoothstep(8.,70.,d)),max(smoothstep(12.,58.,d),.86*smoothstep(9.,24.,d)*smoothstep(.44,.76,length(iC.xy-.5)*2.)),smoothstep(14.,70.,d)*.80,uHzK.x*(1.-exp(-d*uHzK.y)));vec3 v=normalize(uEye-p);float s=lit(iP.xz),bk=pow(max(0.,-dot(v,uL)),2.);
 // Seed the dry tips at the roots, where the plant is still. The shape
 // of the stroke travels with the animated grass and the local wind.
 float gold=smoothstep(.56,.81,textureLod(uNz,iP.xz*vec2(.011,.038)+.19,0.).r+.22*(iA.w-.5));
 float tip=smoothstep(.42,.88,aP.y)*gold*s*(1.-smoothstep(20.,52.,d));
 vL=shine(s)*(1.+(.22*(g-.35)*min(u,1.4)+.30*bk*s));vC=iB.rgb*2.;
 vE=pale(iP.xz)*mix(vec3(.93,.98,1.02),vec3(1.88,1.29,.83),tip);
 vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);gl_Position=vA;}`;
 // the picture is premultiplied; what is green takes the tint of the place, blossoms keep their own colour
 const FS=G_F+LANDV+`in vec2 vT;in vec3 vC,vL,vW,vE;in vec4 vA,vB,vF;uniform sampler2D uAt;uniform vec3 uHz,uAl;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec4 t=texture(uAt,vT,uAl.y);float a=t.a*vF.x+uAl.x;if(a<mix(.12,.42,vF.y))discard;const vec3 Y=vec3(.3,.6,.1);vec3 c=t.rgb*2./max(t.a,.02);float l=dot(c,Y),gk=clamp((c.g-max(c.r*.86,c.b*1.08))/max(l,.02)*10.,0.,1.);
 if(vF.y>0.){vec4 q=textureLod(uAt,vT,4.6);float m=.30/max(dot(q.rgb,Y)*2./max(q.a,.02),.05);c*=mix(1.,m,gk*vF.y*.8);}   // afar, and on a steep bank that is seen from the front, the tufts lose their dark feet and merge into one stand
 float stroke=.64+.255*smoothstep(.08,.135,l)+.30*smoothstep(.19,.275,l)+.19*smoothstep(.37,.49,l);
 c*=mix(1.,stroke,gk*.55*(1.-vF.y));
 c*=mix(vec3(1.),vC,gk);{float o=(1.-gk)*bfar(distance(vW,uEye))*.96;c=mix(c,min(dot(c,Y),.42)*uGr*vC,o);}c=mix(c,dot(c,Y)*uGr,gk*vF.z)*vL*mix(vec3(1.),vE,gk);oC=vec4(mix(c,uHz,vF.w),min(a,1.));oV=velo(vA,vB);}`;
 // the ground: turf from above between the plants; further off the same field as a picture of itself: grain, drifts of single blossoms, waves of the wind
 const FS_G=G_D+G_F+LANDV+G_BED+`in vec2 vP;in vec3 vW,vN,vK;in vec4 vA,vB,vS,vT;uniform sampler2D uTile,uCov;uniform vec3 uHz;uniform vec4 uHzK,uCr;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float grain(vec2 g,float d){float o=log2(max(d,4.)/4.),i=floor(o),f=o-i,s=.21*exp2(-i);vec2 r=vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y);return mix(texture(uNz,r*s).a+texture(uNz,g*s*.37+.3).g,texture(uNz,r*s*.5).a+texture(uNz,g*s*.185+.3).g,f)-1.;}
void main(){vec3 n=normalize(vN);float d=distance(vW,uEye);vec2 g=vW.xz;if(uMw.z>0.&&meet(g)*(1.-uDp*smoothstep(60.,105.,d))>.35+.3*texture(uNz,g*.9).a)discard;
 vec3 av=max(textureLod(uTile,vec2(.5),9.).rgb,.02),t1=texture(uTile,g*.25).rgb/av,t2=texture(uTile,vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y)*.083+.37).rgb/av;
 vec4 cv=texture(uCov,(g-uCr.xy)*uCr.zw);vec2 e=abs((g-uCr.xy)*uCr.zw-.5);cv=mix(cv,vec4(vS.xy,vT.x,0.),max(smoothstep(.47,.49,max(e.x,e.y)),smoothstep(60.,90.,d)));
 float gr=grain(g,d),m=textureLod(uNz,g*.011+.2,0.).r-.5,m2=textureLod(uNz,g*.037+.6,0.).r-.5,w=fwind(g),far=smoothstep(7.,46.,d);
 vec3 c=D(vK.r,vK.g,vK.b);float l=dot(c,vec3(.3,.55,.15));c*=pow(.34/max(l,.05),.78);l=dot(c,vec3(.3,.55,.15));c=mix(c,l*uGr*vec3(1.10,1.,.80),.55+.30*smoothstep(10.,60.,d));c*=mix(vec3(1.),t1*mix(vec3(1.),t2,.5),1.-smoothstep(9.,30.,d));
 c*=mix(.36,1.,far)*(1.+far*(.85*gr+.55*m+.42*m2+.24*(w-.35)))*mix(vec3(.86,.94,1.02),vec3(1.12,1.04,.86),clamp(cv.b+m,0.,1.));
 // blossoms from afar: as many as the plan wants, never smaller than two points of the picture
 float b=textureLod(uNz,g*.11,0.).a,dn=grain(g*1.7+31.,d*1.25)+.5,wh=smoothstep(.10,.75,cv.r*1.1),ye=smoothstep(.06,.6,cv.g*1.2);{float s=dot(g-uWz.xy,uWz.zw)+40.*m2;s=1.-smoothstep(-44.,-4.,s);wh*=s;ye*=s;}c=mix(c,D(240.,243.,236.),wh*smoothstep(1.02-.95*wh,1.30-.72*wh,dn+.35)*.42*far);c=mix(c,D(226.,208.,48.),ye*smoothstep(1.02-.9*ye,1.30-.7*ye,1.35-dn)*.42*far);
 {vec2 gx=dFdx(g),gy=dFdy(g);float sz=float(textureSize(uNz,0).x),l0=.5*log2(max(max(dot(gx,gx),dot(gy,gy))*.35*sz*sz,1e-9));float s=lit(g),nl=max(0.,dot(n,uL));c*=shine(s)*(.34+.84*nl);c=bed(c,g,d,gr,abs(dot(n,normalize(uEye-vW))),l0,shine(s)*(.80+.30*nl));}
 c=mix(c,uHz,uHzK.x*(1.-exp(-d*uHzK.y)));oC=vec4(c,1.);oV=velo(vA,vB);}`;
 // ---- the plan of the plants ----
 // share of plants to leave out (all where the land drops steeply, few on a gentle round top) where a plant holds its head (h: height) before the far land or the sky while its foot is hidden behind an edge of the ground or in the grass before it, seen from her way (q: nearest place of it): thin stalks are lost there, and heads alone would hang in the air
 const crest=(F,way,q,x,y,z,h,B=[0,4,9,14,20,28],lo=-.16)=>{let k=0;for(const b of B){const p=way[max(q-b,0)],dx=x-p[0],dz=z-p[2],l=Math.hypot(dx,dz);if(l<2.5)continue;const e=p.e??F.at(p[0],p[2])+1.3,hd=(y+h-e)/l;let m=-9;for(const t of[.2,.35,.5,.65,.76,.86,1-.8/l])m=max(m,e+(F.at(p[0]+dx*t,p[2]+dz*t)-e)/t-y);if(m<lo||m>1.7)continue;let g=-9;for(const u of[1.5,3,6,12,25,50]){const t=1+u/l;g=max(g,(F.at(p[0]+dx*t,p[2]+dz*t)-e)/(l+u));}if(g<hd)k=max(k,mix(.88,1,sstep(.22,.42,(y-F.at(x+dx/l*9,z+dz/l*9))/9)));}return k;};
 const plant=()=>{const I=FLORA.ID,way=ways,R=rng(7717),pick=a=>I[a[R()*a.length|0]];
  // distance to the way and its direction, every 2 m
  const gx=-262,gz=-532,gn=262,gm=322,DW=new Float32Array(gn*gm),HW=new Float32Array(gn*gm),QW=new Uint16Array(gn*gm),TH=new Set([...'cosmos0 cosmos1 cosmos2 cosmos3 cosmos4 cosmos5 cosmos6 hay0 hay1 hay2 hay3 parsley0 parsley1 poppy poppytall corn0 corn1 redclover plantain dock clocks knap sorrel thistle mix0 daisy0 daisy1 daisy2 butter0 butter1 far3 far4 far5 far6 far7 far8'.split(' ')].map(n=>I[n])),WT=new Set([...'daisy0 daisy1 daisy2 parsley0 parsley1 mix0 far4 far7'.split(' ')].map(n=>I[n]));{const hd=way.map((p,i)=>{const a=way[max(i-3,0)],b=way[min(i+3,way.length-1)];return Math.atan2(b[0]-a[0],-(b[2]-a[2]));});for(let j=0;j<gm;j++)for(let i=0;i<gn;i++){const x=gx+i*2,z=gz+j*2;let m=1e9,q=0;for(let k=0;k<way.length;k++){const p=way[k],d=(p[0]-x)**2+(p[2]-z)**2;if(d<m){m=d;q=k;}}DW[j*gn+i]=Math.sqrt(m);QW[j*gn+i]=q;const p=way[q],s=(x-p[0])*cos(hd[q])+(z-p[2])*sin(hd[q]);HW[j*gn+i]=hd[q]+rad(26)*Math.tanh(s/9);}}
  const at=(x,z)=>clamp(Math.round((z-gz)/2),0,gm-1)*gn+clamp(Math.round((x-gx)/2),0,gn-1);
  const X=K.fx,GR=[[1.02,1.02,.92],[.90,1.0,.86],[1.16,1.08,.84],[.94,1.06,1.0],[1.10,1.12,.90]];
  const grass=['grass0','grass1','grass2','grass3','soft0','soft1'],lush=['lush0','lush1','grass0','grass2'],hay=['hay0','hay1','hay2','hay3'],low=['mown0','mown1','clover0','clover1','soft1'],white=['daisy0','daisy1','daisy2','daisy0','daisy2','mix0','parsley0'],pink=['cosmos0','cosmos1','cosmos2','cosmos3','cosmos4','cosmos5','cosmos6','cosmos1'],yellow=['butter0','butter1','butter0','butter1','mix0'];
  // towards the flower hill the white and yellow flowers end, single pink ones begin (s: metres on the way over to it)
  const O=MELD.from(),F=F_.plan=(x,z)=>{const q=K.zone(x,mz(z)),s=(x-O[0])*O[2]+(z-O[1])*O[3]+(nz(x,z,.045,83)-.5)*50,go=1-sstep(-44,-4,s),a=nz(x,z,.020,3),b=nz(x,z,.055,11);return{w:q.w*go,y:q.y*go,pk:.55*Math.pow(sstep(-26,150,s),1.4),sh:q.sh,tall:clamp((a-.5)*4.2+(b-.5)*2.6+.42),pop:go*sstep(.60,.72,nz(x,z,.038,31))*sstep(.40,.58,nz(x,z,.21,37)),corn:go*sstep(.60,.72,nz(x,z,.034,47))*sstep(.42,.60,nz(x,z,.24,43)),clov:sstep(.52,.66,nz(x,z,.050,59)),um:go*sstep(.58,.70,nz(x,z,.030,67))};};
  const one=(P,x,z,sc,far)=>{const o=at(x,z),q=F(x,z),r=R(),be=BED.at('K',x,z,X.at(x,z)),bk=BED.kind(be,R,far);let k,h=sc*(.80+.42*R());if((q.w>.02||q.pk>.02)&&DW[o]<14){const a=sstep(1.5,6.5,DW[o]+(nz(x,z,.31,151)-.5)*5);q.w*=mix(.24,1,sstep(2,11,DW[o]+(nz(x,z,.31,151)-.5)*5));q.pk*=mix(.3,1,a);}   // a white drift right beside her way would light up the picture for a moment
   if(bk!=null)k=bk;else if(far)k=r<q.w*1.06?(q.um>.4&&R()<.5?I.far7:I.far4):r<q.w*1.06+q.y*.95?I.far5:R()<.10?I.far3:R()<.7*max(q.pop,q.corn,q.clov*.5)?I.far6:R()<q.tall?I.far1:R()<.5?I.far0:I.far2;else if(r<q.w*1.06)k=q.um>.4&&R()<.5?pick(['parsley0','parsley1']):pick(white);else if(r<q.w*1.06+q.y*.95)k=pick(yellow);
   else{const u=R();if(u<.16*q.pop)k=pick(['poppy','poppy','poppytall']);else if(u<.16*q.pop+.14*q.corn)k=pick(['corn0','corn1']);else if(u<.30+.02)k=R()<.10+.40*q.clov?pick(['clover0','clover1','redclover','redclover']):R()<.16?pick(['plantain','dock','clocks','fern','knap','butter0','daisy1','sorrel','plantain','fern','clover0']):pick(grass);
    else if(R()<q.tall*.45)k=q.um>.5&&R()<.10?pick(['parsley0','parsley1']):pick(hay);else k=R()<.55-.35*q.tall?pick(low):pick(R()<.4?lush:grass);if(R()<.0022)k=I.thistle;}
   if(far&&be.am>.1&&bk!=null)h*=.62;const g=K.fx.grad(x,z),c=GR[R()*5|0],v=(.80+.36*R())*mix(.80,1.14,q.sh),y=HW[o]+(R()+R()-1)*rad(62);if(TH.has(k)&&DW[o]<90){const e=crest(X,way,QW[o],x,X.at(x,z),z,h*.8)*(1-.93*be.g);if(e>0&&be.g<.3&&WT.has(k)||abs(sin(x*12.9898+z*78.233)*43758.5)%1<e)k=far?I.far0:(o*7+k)%10<6?I[WT.has(k)?'clover0':'redclover']:I[grass[(o+k)%4]];if(e)h*=.68;}/* white heads before the sky look like foam in the air: none of them. Low clover stands there, seen only from above */P.add(x,X.at(x,z),z,h,k,-y+(R()<.5?PI:0),R(),c[0]*v,c[1]*v,c[2]*v,-g[0]*-1,-g[1]*-1,R()<.5);};
  // sow: plots of size s; n: plants on a square metre at distance d from the way (0: none)
  const sow=(s,sc,n,far)=>{const P=new Plot(s,far?2:s>6?3:4),i0=floor(gx/s),i1=Math.ceil((gx+gn*2)/s),j0=floor(gz/s),j1=Math.ceil((gz+gm*2)/s);for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){const d=max(0,DW[at((i+.5)*s,(j+.5)*s)]-s*.6);if(n(d)<=0)continue;P.open(i,j);const N=n(d)*s*s,m=Math.ceil(Math.sqrt(N)),ord=Array.from({length:m*m},(_,q)=>q);for(let q=m*m-1;q>0;q--){const w=R()*(q+1)|0,t=ord[q];ord[q]=ord[w];ord[w]=t;}for(const q of ord){const x=(i+(q%m+R())/m)*s,z=(j+((q/m|0)+R())/m)*s;one(P,x,z,sc,far);}P.close();}return P.seal();};
  F_.P=[sow(6,1.08,d=>d<13?11:0),sow(12,1.12,d=>d<52?4.6:0),sow(24,1.1,d=>d<100?1.15:d<150?.5:0,1)];
  // the same plan as a picture for the ground
  const cs=.5,cx=-150,cz=-500,cw=420,ch=1140,a=new Uint8Array(cw*ch*4);for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){const x=cx+(i+.5)*cs,z=cz+(j+.5)*cs,o=(j*cw+i)*4;if(DW[at(x,z)]>62){a[o+2]=110;continue;}const q=K.zone(x,mz(z));a[o]=q.w*255;a[o+1]=q.y*255;a[o+2]=q.sh*255;}
  F_.bed=BED.cover('K',X,-150,-250,90,70,(x,z)=>MELD.s('K',x,z)>150);
  F_.cov=tex2D(cw,ch,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,cw,ch,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);F_.cr=[cx,cz,1/(cw*cs),1/(ch*cs)];};
 const init=k=>{K=k;K.fx=K.fd.wide(LAY.ground('K'));flightCoords(K.fx,K.path).attach();const n=K.path.length,A=LAY.wayIn('K'),e=K.path[0],m=A.filter(p=>p[2]>e[2]-6);{const l=LAY.leg('K'),n=K.path.length,k=K.path.filter(p=>V.len(V.sub(p,LAY.own('K',l.a).p))<V.len(V.sub(LAY.own('K',l.b).p,LAY.own('K',l.a).p)));ways=[...m,...k,...A.slice(m.length)];}FLORA.init();F_.P||plant();
  F_.pg=new Prog('fgnd',FS_G,VS_KGND);F_.pp=new Prog('fcard',FS,VS.replace('MEETS','r<m*(1.-uDp*smoothstep(60.,105.,d))'));F_.ok=true;};
 const keepF=(d0,e)=>d=>min(1,Math.pow(d0/max(d,.5),e));
 // picture f of the clip in the one flight
 F_.way=()=>ways;F_.kit={Plot,GEO,G_F,VS,FS,keepF,crest};   // the flower hill is drawn with the same tools (33b_k_slope.js)
 F_.ready=K_=>{if(!F_.ok||K!==K_)init(K_);return F_;};
 // the land at one moment of the exposure (q: 33b_l_photo.js); from the near to the far, what is hidden need not be drawn
 F_.part=q=>{const{c,vis,U}=q;gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);const trees=()=>{if(LAY.leg('K').b<2700)return;/* the wood on the slope to the left stood where the flower hill lies now */K.trp.use({...U,uT:K.trt,uJl:0});gl.bindVertexArray(K.tva);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,KTREE.length);gl.bindVertexArray(null);};
  const V_=(P_,r,kp)=>{F_.pp.use({...U,uAt:FLORA.tex,uRc:FLORA.rect,uDm:FLORA.dim,uRng:r,uKp:kp,uAl:[q.al,-.6,1.9]});P_.draw(vis,c.pos,r[0],r[1],keepF(kp[0],kp[1]));};
  V_(F_.P[0],[1.,17,1.4,5],[9,1.2,.5]);V_(F_.P[1],[10,52,5,18],[26,1.1,.5]);V_(F_.P[2],[30,175,16,60],[60,1.1,.35]);trees();FACES.part('K',q);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);F_.pg.use({...U,uTile:K.tile,uCov:F_.cov,uCr:F_.cr,...F_.bed});K.fx.draw(vis);};
 F_.draw=(K_,f,t)=>PHOTO.draw('K',K_,f,t);
 return F_;})();
