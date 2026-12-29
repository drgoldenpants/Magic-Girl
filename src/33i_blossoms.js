// ---------- the flower bed of the one flight, close by: single open blossoms along her way ----------
// The pictures of whole plants (33b_i_flora.js) stand upright: who looks down on them from her height sees grass between them and hardly a flower. Real blossoms turn their faces up to the light.
// So within some metres of her way every flower has its open face here, tilted a little each in its own way: cosmos with eight notched petals, daisies, buttercups. What blooms where, how thick and in which colour: 33a_flower_bed.js, the same as for the plants.
const FACES=(()=>{const A_={},P={};let prog=null;
 const N=30,WIDE=9,CELL=4,
 // [colour of the petals, kind (0 cosmos, 1 daisy, 2 buttercup), radius]
 LOOK={cos:[[236,120,182],[246,166,208],[214,60,140],[250,214,232],[252,248,250]],day:[252,251,246],but:[250,214,40],vio:[190,140,220],red:[226,56,34],blu:[92,120,230]};
 const VS=()=>FIELD.kit.VS.split('uniform vec4 uRc[56]')[0]+`uniform vec4 uHer;uniform vec4 uHzK;uniform float uT;out vec2 vT;flat out vec3 vC,vK;out vec3 vL;out vec4 vA,vB;out float vH;
void main(){float d=distance(iP,uEye),k=(iC.z>.5?smoothstep(46.,30.,d+iB.a*9.):smoothstep(16.,8.,d+iB.a*5.))*smoothstep(.45,.9,d);if(uMw.z>0.){float m=meet(iP.xz),r=.02+.96*fract(iB.a*191.3+iP.x*7.7);if(MEETS)k=0.;}if(k<.02){gl_Position=vec4(9.,9.,9.,1.);return;}
 float R=iA.w*.1*k*mix(1.28,1.,smoothstep(12.,36.,d)),yw=iA.z*6.2831853,g=fwind(iP.xz),ph=iB.a*40.+dot(iP.xz,vec2(1.7,2.3));vec2 tl=(iC.xy-.5)*(iC.z>.5?4.2:1.5)+uWi.zw*((g-.2)*.35+.05*sin(uT*6.7+ph));
 // nothing close to the lens stands up to the height of the eye
 float h=iA.x*2.,lo=uEye.y-iP.y;h=mix(h,min(h,max(lo-.30,.10)),smoothstep(12.,6.,d)*smoothstep(-.05,.4,lo));vec2 r=iP.xz-uHer.xy;float rl=length(r),w=uHer.w*exp(-rl*rl*.55);tl+=r*w*.7;
 vec3 n=normalize(vec3(tl.x,1.,tl.y)),x=normalize(cross(vec3(sin(yw),0.,cos(yw)),n)),z=cross(n,x);vec2 q=vec2(aP.x*2.,aP.y*2.-1.);vec3 p=iP+vec3((tl*(iC.z>.5?.12:.30)+r*w*.3)*h+uWi.zw*(g-.2)*.10,0.).xzy+vec3(0.,h,0.)+(x*q.x+z*q.y)*R;
 vT=q;vC=iB.rgb*iB.rgb;vK=vec3(floor(iA.y*255.+.5),fract(iB.a*57.3),0.);vec3 v=normalize(uEye-p);float s=lit(iP.xz),l=dot(n,uL),f=dot(n,v)<0.?-1.:1.;vL=shine(s)*(.60+.52*max(l*f,0.)+.42*max(-l*f,0.));vH=uHzK.x*(1.-exp(-d*uHzK.y));vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);gl_Position=vA;}`,
 FS=LANDV+`in vec2 vT;flat in vec3 vC,vK;in vec3 vL;in vec4 vA,vB;in float vH;uniform vec3 uHz;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vT),a=atan(vT.y,vT.x),n=vK.x<.5?8.:vK.x<1.5?17.:5.,u=a*n/6.2831853+vK.y,f=abs(fract(u)-.5)*2.,id=floor(u),e,px=fwidth(r)*1.2+.02;vec3 c=vC;
 float w=fract(sin(mod(id,n)*41.3+vK.y*97.)*917.3);
 if(vK.x<.5){e=.93+.07*w-.26*pow(f,3.5)-.035*cos(f*9.);c*=mix(vec3(.84,.49,.65),vec3(1.10,1.04,1.06),smoothstep(.29,.51,r+.10*w))*(1.-.30*smoothstep(.72,1.,f))*(.90+.18*w)*(1.-.06*cos(f*22.));}
 else if(vK.x<1.5){e=.90+.10*w-.42*pow(f,2.6);c*=(1.-.38*smoothstep(.5,1.,f))*(.90+.12*w);}
 else{e=.96-.20*pow(f,4.);c*=mix(.72,1.12,smoothstep(.1,.9,r))*(1.-.22*smoothstep(.8,1.,f));}
 float al=smoothstep(e+px,e-px,r),ct=vK.x<.5?.19:vK.x<1.5?.30:.22;c=mix(c,mix(vec3(.62,.27,.02),vec3(.93,.60,.05),smoothstep(ct,ct*.4,r)),smoothstep(ct+px,ct-px,r));if(al<.3)discard;oC=vec4(mix(c*vL,uHz,vH),al);oV=velo(vA,vB);}`;
 // their stems with fine leaves, upright towards the eye: before the sky the open faces alone hung there like loose flecks
 const VSS=()=>{const v=VS(),i=v.indexOf(' vec3 n=normalize(vec3(tl.x');if(i<0)throw new Error('blossoms: stem');return v.slice(0,i).replace('void main(){','out float vS_;   // 1: the plant stands before the sky. The blur of the flight wipes thin stalks away there, only a close mass of leaves lasts\nvoid main(){')+`
 vec3 t_=iP+vec3((tl*(iC.z>.5?.12:.30)+r*w*.3)*h+uWi.zw*(g-.2)*.10,0.).xzy+vec3(0.,h,0.),v=normalize(uEye-iP),sd=normalize(cross(vec3(0.,1.,0.),v)+1e-5);
 vS_=smoothstep(.13,.02,(uEye.y-t_.y)/max(d,.5))*smoothstep(3.,7.,d);
 float y=aP.y,wd=mix(1.,1.9,vS_)*(floor(iA.y*255.+.5)<.5?.24:.10)*smoothstep(4.,9.,d)*k*min(1.,h*2.2);vec3 p=mix(iP,t_,y);p.xz=mix(iP.xz,t_.xz,y*y);p+=sd*aP.x*wd;
 vT=vec2(aP.x*2.,y);vK=vec3(wd*.5,fract(iB.a*57.3),h);vC=.14*uGr*mix(.5,1.35,fract(iB.a*91.7))*mix(vec3(.72),vec3(1.20,1.12,.95),y);float s=lit(iP.xz);vL=shine(s)*(.62+.34*y);vH=uHzK.x*(1.-exp(-d*uHzK.y));vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);
 // the close leaves count as standing a little further back: they cover the sky, never the slope or a blossom
 vec4 b_=uVP*vec4(p+normalize(p-uEye)*3.2*vS_,1.);gl_Position=vec4(vA.xy,b_.z/b_.w*vA.w,vA.w);}`;},
 FSS=LANDV+`in vec2 vT;flat in vec3 vC,vK;in vec3 vL;in vec4 vA,vB;in float vH,vS_;uniform vec3 uHz;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float x=abs(vT.x),px=fwidth(vT.x)*.75+.001,e=.0032/vK.x,a=smoothstep(e+px,e-px,x)*min(1.,2.*e/px+.30);
 // feathery leaves: thin threads that rise to both sides, shorter towards the blossom
 float sg=vT.x<0.?.37:0.,u=(vT.y-x*.30)*vK.z*13.+sg+vK.y*3.,f=abs(fract(u)-.5)*2.,ln=(1.-vT.y*mix(.85,.45,vS_))*mix(.62+.38*sin(floor(u)*2.4+vK.y*9.),1.,vS_*.6),fw=fwidth(u)*1.6+.02;a=max(a,smoothstep(.22+fw,.22-fw*.5,f)*step(x,ln)*step(vT.y,mix(.72,.90,vS_))*mix(.8,mix(.45,.85,vS_),smoothstep(.25,1.1,fw)));a=max(a,vS_*smoothstep(.95,.35,vT.y)*step(x,ln));if(a<.08)discard;oC=vec4(mix(vC*vL,uHz,vH),a);oV=velo(vA,vB);}`;
 const plant=id=>{const L=land(id),way=L.way,F=L.F,R=rng(id==='K'?4711:4712),Q=new FIELD.kit.Plot(CELL,2),own=new Map(),mb=id==='C'?LAY.toOwn('C',M.id(),LAY.eye(1762).p).p:null,/* the steep bank ahead of her at 1725-1775: one looks straight at it, there they stand up to the top */by=(a,f)=>a[f*a.length|0];
  for(const p of way){const rc=mb&&Math.hypot(p[0]-mb[0],p[2]-mb[2])<34?8:3;for(let j=-rc;j<=rc;j++)for(let i=-rc;i<=rc;i++){const a=floor(p[0]/CELL)+i,b=floor(p[2]/CELL)+j;own.set(a+','+b,[a,b]);}}
  for(const[a,b]of own.values()){Q.open(a,b);const n=N*CELL*CELL;for(let q=0;q<n;q++){const x=(a+R())*CELL,z=(b+R())*CELL,u=R(),v=R(),s=R(),t=R(),y=R();let m=1e9;for(const p of way)m=min(m,(p[0]-x)**2+(p[2]-z)**2);m=Math.sqrt(m);const sl=mb&&m<30?F.grad(x,z):null,bk=sl?sstep(.25,.6,Math.hypot(sl[0],sl[1]))*sstep(38,26,Math.hypot(x-mb[0],z-mb[2]))*sstep(30,24,m):0;if(u>max(m>WIDE?0:1-.6*sstep(4,WIDE,m),bk))continue;const up=bk>.05&&R()<.9,bs=up?.62/max(.8,Math.hypot(sl[0],sl[1])):0;/* seen from below: they look out from the slope, not up */const y0=F.at(x,z),e=BED.at(id,x,z,y0);
    let c,k,r,h;const lead=v<e.am;if(!lead&&v>e.am+(1-e.am)*e.si*.42)continue;const i=lead?(s<mix(.50,.74,e.k)?e.a:s<.92?e.b:6):t<.62?3:4;
    if(i<=2){c=i===0?by([0,0,1,0,2],t):i===1?by([3,1,3,4],t):by([2,2,0],t);c=LOOK.cos[c];k=0;r=mix(.040,.060,y);h=mix(.34,.78,R());}else if(i===3){c=LOOK.day;k=1;r=mix(.022,.034,y);h=mix(.16,.42,R());}else if(i===4){c=LOOK.but;k=2;r=mix(.017,.026,y);h=mix(.18,.46,R());}else if(i===5){c=LOOK.vio;k=0;r=mix(.034,.050,y);h=mix(.30,.66,R());}else{c=t<.4?LOOK.red:t<.7?LOOK.blu:LOOK.cos[4];k=t<.4?2:t<.7?1:0;r=mix(.028,.042,y);h=mix(.3,.6,R());}
    const o=LAY.over&&id==='C'?LAY.over(x,z):-99;if(o>-10)continue;const g=.93+.14*R();Q.add(x,y0,z,h,k,R()*TAU,r*(up?14:10),...c.map(w=>Math.pow(w/255,1.1)*g*2*.98),(R()-.5)*(up?.5:.9)-(up?sl[0]*bs:0),(R()-.5)*(up?.5:.9)-(up?sl[1]*bs:0),up);}Q.close();}
  return Q.seal();},
 land=id=>id==='K'?{way:FIELD.way(),F:SCENES.K.fx}:{way:SLOPE.way,F:SCENES.C.fx};
 A_.part=(id,q)=>{if(LAY.now&&(LAY.now.n<1410||LAY.now.n>1920))return;const L=P[id]||=plant(id);prog||={};const g=prog[id]||=new Prog('faces'+id,FS,VS().replace('MEETS',id==='K'?'r<m':'r>=m'));g.use({...q.U});L.draw(q.vis,q.c.pos,.3,46,()=>1);const h=prog[id+'s']||=new Prog('stems'+id,FSS,VSS().replace('MEETS',id==='K'?'r<m':'r>=m'));h.use({...q.U});L.draw(q.vis,q.c.pos,.3,46,()=>1);};
 return A_;})();
