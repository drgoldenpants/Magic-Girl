// ---------- Shot J: she carves a turn in front of the low sun with one hand in the water ----------
// two trails on the water of 36_dusk.js: a thin torn line behind the hand and the broad wake of the bristles
// uHnd, uTl: courses of hand and bristles (see TRAIL) with the strength and the relative width of what they left
const G_WAKEJ=`uniform vec4 uHnd[${DTN}],uTl[${DTN}],uHk,uTk;uniform float uAdv,uChurn;TRAIL(handAt,uHnd)TRAIL(tailAt,uTl)
Wk wake(vec2 p,vec2 x,float t){Wk w=Wk(0.,0.,0.,0.,0.,vec2(0.));if(t<14.){
 {vec2 m;vec4 r=handAt(p,m);float q=r.x*uLat,l=r.y;vec2 rt=vec2(-r.w,r.z);if(m.x>.01&&q>-.2&&q<8.&&abs(l)<1.4){float al=uAdv-q;vec4 A=texture(uFo,vec2(al*.21,l*1.3+.2)),B=texture(uFo,vec2(al*.55,l*3.1+.6));
  float on=uHk.x*m.x*smoothstep(-.10,.04,q),wd=(uHk.y+uHk.z*max(q,0.))*(.55+1.0*texture(uFo,vec2(al*.27,.37)).a);l+=wd*2.2*(texture(uFo,vec2(al*.31,.83)).a-.44);float e=l/wd,ax=abs(e);
  w.f+=on*(exp(-ax*ax*1.6)*(.35+1.1*smoothstep(.28,.62,A.a*.5+B.a*.5))+exp(-ax*.60)*smoothstep(.46,.72,B.a*.7+B.r*.35)*.7);w.m+=on*exp(-ax*.40)*.7*smoothstep(.35,.62,A.a);
  w.s+=rt*on*(-e*.30*exp(-ax*ax*.30)+(B.a-.42)*.5*exp(-ax*.4));}}
 {vec2 m;vec4 r=tailAt(p,m);float q=r.x*uLat,l=r.y;vec2 r2=vec2(-r.w,r.z);if(m.x>.01&&q>-.6&&q<12.&&abs(l)<3.){float al=uAdv-q+3.7;vec4 A=texture(uFo,vec2(al*.14,l*.44+.3)),B=texture(uFo,vec2(al*.40,l*1.05+.1));float ln=texture(uFo,vec2(al*.055+.2,l*.9)).a;
  float on=uTk.x*m.x*smoothstep(-.50,.10,q),wd=m.y*(uTk.y+uTk.z*pow(max(q,0.),.8))*(.70+.65*texture(uFo,vec2(al*.11,.57)).a);l+=wd*1.1*(texture(uFo,vec2(al*.19,.13)).a-.44);float e=l/wd,ax=abs(e),fd=exp(-max(q,0.)*uTk.w);
  w.f+=on*fd*(smoothstep(1.3,.30,ax)*(.12+.85*smoothstep(.40,.68,A.a*.55+B.a*.45)+.30*smoothstep(.45,.62,ln))+.75*exp(-pow((ax-1.02)/.26,2.))*(.15+1.1*smoothstep(.36,.62,B.a))+smoothstep(2.8,1.,ax)*smoothstep(.50,.76,B.a*.7+B.r*.35)*.5);
  w.m+=on*fd*(smoothstep(1.5,.5,ax)*.75*mix(.25,1.,smoothstep(.38,.60,A.a*.6+B.a*.4))+smoothstep(3.,1.,ax)*.45*smoothstep(.35,.62,A.a));w.t=on*smoothstep(1.0,.4,ax)*.35;w.s+=r2*on*(sign(e)*.35*exp(-pow((ax-1.4)/.45,2.))+(B.a-.42)*.8*smoothstep(2.4,.4,ax));}}}
 if(uChurn>.01){float c=smoothstep(.60,.90,texture(uFo,x*.075).r*.6+texture(uFo,x*vec2(.19,.11)).a*.6);w.m+=uChurn*c*smoothstep(12.,3.,t);}
 return w;}
`;
SCENES.J={
 V:.40,H0:.60,
 init(){DUSK.init();const S=this,T=TRACKS,B=(n,f,D,o)=>DUSK.board(n,S.camAt(f),D,o);this.sunD=skyDir(47,10);this.sunG=skyDir(47,5);this.glow=[.16,.075,.055,7];
  this.sea=new Prog('duskSeaJ',FS_DUSKSEA.replace('//<wake>',()=>G_WAKEJ),VS_SEAG);this.sk=DUSK.skyFor('envDJ',1,0,-2,56,[1.6,.35,.8,.9]);
  this.wave=new Sea({wind:4.6,fetch:1.3e4,dir:1.95,L:[61,11.9,2.3],chop:[1,1.05,.95],spread:1.6,far:60,seed:33});
  // heading of the flight over ground (deg, + = right): one swing to the right and back. It fits the places at which the clip shows its rocks and the lines that hand and broom leave on the water,
  // so one steady flight past rocks that stand still gives all of them
  this.HD=[[2384,-30],[2392,-24],[2400,-15.8],[2408,-5.26],[2416,4.49],[2424,12.53],[2432,18.85],[2440,23.47],[2448,26.36],[2456,27.55],[2464,27.02],[2472,24.78],[2480,20.83],[2488,15.16],[2496,7.77],[2504,-1.32],[2512,-12.13],[2520,-22],[2528,-29],[2544,-34]];
  const org=DUSK.path(0,f=>[S.V,spline(S.HD,f)[0]],2366,2546),o0=org(2407);this.pos=f=>{const q=org(f);return[q[0]-o0[0],q[1]-o0[1]];};this.way=f=>DUSK.wayOf(S.pos,f);
  // trails: start and a second point on the screen (px), read off the clip
  this.TH=[[2400,640,484,770,640],[2407,641,485,770,640],[2414,660,515,880,630],[2420,672,508,770,660],[2426,712,490,752,680],[2432,745,500,770,700],[2440,760,480,800,660],[2449,722,466,800,640],[2458,795,498,880,610],[2470,809,493,960,620],[2480,774,484,1000,600],[2488,743,487,1000,562],[2496,716,488,1000,572],[2504,694,490,1012,557],[2512,675,493,980,592],[2520,660,495,960,600]];
  this.TT=[[2400,340,560,180,700],[2407,330,560,170,700],[2412,240,530,60,680],[2417,230,500,0,655],[2422,230,490,0,660],[2427,250,520,20,690],[2432,340,540,80,710],[2437,590,600,440,715],[2441,770,610,770,715],[2445,960,560,1010,710],[2449,1100,570,1190,710],[2453,1080,540,1230,690],[2458,1060,500,1270,610],[2463,1040,485,1270,580],[2470,1010,490,1270,590],[2480,960,490,1270,585],[2488,950,472,1270,580],[2496,930,465,1270,575],[2504,940,478,1270,550],[2512,950,482,1270,575],[2520,950,482,1270,575]];
  this.WH=[[2400,.4],[2407,.5],[2411,1],[2428,1],[2431,.6],[2434,.1],[2437,0],[2448,0],[2452,.12],[2466,.14],[2478,.22],[2486,.45],[2520,.50]];
  this.WT=[[2400,1],[2432,1],[2438,1],[2452,1],[2460,.8],[2470,.7],[2484,.85],[2520,.9]];
  // the dark swell in front of the lens: how far to the right of the camera (m), half width, reach, strength
  this.DM=[[2400,-.45,.90,1.95,.6],[2414,-.45,.85,2.0,.9],[2420,-.46,.78,2.0,1],[2430,-.2,.9,1.9,.9],[2440,.1,1.1,1.8,.8],[2450,.15,1.35,1.9,.85],[2463,.1,1.45,1.97,.9],[2490,.1,1.35,1.6,.9],[2512,.05,1.3,1.6,.9]];
  const px=(f,u,v,y=0)=>{const c=S.camAt(f),d=M.dir(c.w,[(u/640-1)*ASP/c.F,(1-v/360)/c.F,-1]),s=(c.pos[1]-y)/max(-d[1],.02);return[c.pos[0]+d[0]*s,c.pos[2]+d[2]*s];};
  // where hand and bristles touched the water, picture by picture
  this.cH=DUSK.course(f=>px(f,...spline(S.TH,f).slice(0,2)),2368,2516);this.cT=DUSK.course(f=>px(f,...spline(S.TT,f).slice(0,2)),2368,2516);
  // strength and width of the wakes by the picture in which they were made
  this.wH=f=>[spline(S.WH,f)[0],1];this.wT=f=>{const l=sstep(2437,2450,f);return[spline(S.WT,f)[0]*mix(1.6,1.35,l),mix(1,.5,l)];};
  // rocks: how far off each stood when its picture was read. Fitted to their bearing and size in the clip over the whole shot
  this.rock=[B('low',2504,106.6),B('sunrock',2507,92.9,{dz:.3,ti:[.70,.78,.92]}),B('slab',2479,143.6,{dz:.3,ti:[.62,.74,.92]}),B('isl',2507,133.6),B('mtn',2420,84.2,{lean:.7,ext:[.2,.49,.75],ti:[1.45,1.10,.95]})];
  // spray: velocities are given relative to the camera (right, up, away) and turned into the world
  const dir=f=>{const a=rad(spline(S.HD,f)[0]);return[sin(a),-cos(a)];},yw=f=>rad(spline(T.cam.J,f)[2]),wv=(f,a,b,c)=>{const h=dir(f),y=yw(f),k=S.V;return[h[0]*k+cos(y)*a+sin(y)*c,b,h[1]*k+sin(y)*a-cos(y)*c];};
  const wh=f=>spline(S.WH,f)[0],wt=f=>spline(S.WT,f)[0],em=[],E2=o=>em.push({f0:2396,f1:2514,...o});
  const hp=(f,R)=>{const q=S.cH.dir(f);return[q[0]+(R()-.5)*.05,.01+.03*R(),q[1]+(R()-.5)*.05];},tp=(r,y0,y1)=>(f,R)=>{const q=S.cT.dir(f),n=f>2440,k=n?.45+1.3*r*R():(R()-.35)*r,l=n?.12:0;return[q[0]-q[2]*k-q[3]*l+(R()-.5)*r*.5,mix(y0,y1,R()),q[1]-q[3]*k+q[2]*l+(R()-.5)*r*.5];};
  // a low splash at the hand, the plume behind the bristles that stays over the wake while it rises and spreads
  this.vol=new DuskVol({E:[.030,.035,.045,.065,.080,.070,.050,.040,.036,.034,.030],mo:[.80,.12,.10,1],box:[-.08,1.6,-.45,.45,.40],n:36,sig:22,eps:.40,no:[.07,.62,.80,5],th:[1.0,1.8,.42,.10],tk:[.55,1.6,.06,.55],seed:.33});
  // the plume is a torn body too: before the turn it leans to the far side on the left, after it it stands up behind the bristles
  const pb={body:1,eps:.02,mo:[.35,.25,.10,1],n:52,no:[.11,1.2,.5,10],tk:[.12,2.4,.006,1.6]};
  this.plA=new DuskVol({...pb,E:[-.03,-.10,-.045,-.10,.10,.10,.10,5,0,1.5,.7],box:[-.10,4.2,-2.2,.5,1.2],sig:3.4,sg:1.6,no:[.13,2.0,.85,10],th:[.95,1.5,.09,.25],seed:.71});
  this.plB=new DuskVol({...pb,E:[.03,.10,.040,.15,.12,.075,.45,4,0,.7,1.5],box:[-.10,4.2,-.5,2.2,1.7],eps:.70,sig:3.2,sg:2.3,no:[.13,1.05,.44,10],th:[1.35,2.3,.13,.25],tk:[.12,2.8,.006,3.2],seed:.71});
  this.PH=[[2390,.45],[2436,.42],[2446,.45],[2451,.70],[2456,.82],[2462,.70],[2467,.62],[2471,.88],[2477,.70],[2482,.92],[2488,1.05],[2496,.92],[2506,1.08],[2520,1]];
  this.WP=[[2400,1],[2412,1],[2420,.9],[2428,.8],[2434,.6],[2440,.4],[2448,.6],[2456,.9],[2466,1],[2520,1]];
  E2({n:16,s:wh,at:hp,v:(R,f)=>{const q=S.cH.dir(f),k=.05+.16*R();return wv(f,0,.008+.040*Math.pow(R(),2),0).map((v,i)=>i===1?v:v-[q[2],0,q[3]][i]*k*.8+(R()-.5)*.018);},life:8,drag:.05,cl:6,size:R=>.0014+.0042*Math.pow(R(),3),a:.6});
  // water that falls off the fingers when she lifts the hand
  em.push({n:26,f0:2429.5,f1:2437,at:(f,R)=>{const q=S.cH.dir(f);return[q[0]+(R()-.5)*.09,.05+.26*R(),q[1]+(R()-.5)*.09];},v:(R,f)=>wv(f,(R()-.5)*.05,-.006+.012*R(),-.02-.06*R()),life:9,drag:.02,cl:4,cw:.5,size:R=>.0018+.0036*Math.pow(R(),2),a:.6});
  const pl=(s0,s1,sd,u0,u1)=>(R,f)=>{const q=S.cT.dir(f),s=mix(s0,s1,R()),b=(R()-.5)*sd,u=mix(u0,u1,Math.pow(R(),1.5)),c=wv(f,0,u,0);return[c[0]-q[2]*s-q[3]*b,u,c[2]-q[3]*s+q[2]*b];};
  E2({n:36,f1:2440,s:wt,at:tp(.30,.02,.13),v:pl(.05,.34,.16,.01,.115),life:11,drag:.04,cl:9,size:R=>.0016+.0050*Math.pow(R(),4),a:.5});
  // after the turn only fine drops, and only beyond the bristles
  E2({n:36,f0:2440,s:wt,at:tp(.30,.02,.13),v:pl(.05,.34,.16,.01,.115),life:11,drag:.04,cl:9,size:R=>.0012+.0026*Math.pow(R(),4),a:.5});
  // drops thrown high while the broom swings out of the turn
  em.push({n:56,f0:2452,f1:2470,at:(f,R)=>{const q=S.cT.dir(f),k=.85+1.2*R();return[q[0]-q[2]*k-q[3]*.25+(R()-.5)*.25,.04+.34*R(),q[1]-q[3]*k+q[2]*.25+(R()-.5)*.25];},v:pl(.0,.07,.05,.05,.135),life:14,drag:.03,cl:6,cw:.6,size:R=>.0012+.0030*Math.pow(R(),4),a:.55});
  this.spray=new DuskSpray(em,29);this.px=px;},
 camAt(f){const[v,r,y]=spline(TRACKS.cam.J,f),F=focal('J'),p=this.pos(f);return mkCam(camRot(F,v,r,rad(y)),[p[0],this.H0,p[1]],F);},
 frame(f,t){const P=POST,cam=this.camAt(f),pc=this.camAt(f-1),U=camU(cam,pc,t),sk=this.sk,D3=DUSK,e0=1-sstep(2426,2438,f);
  const it=riderItem(f,cam,pc,t,{uDressT:[.62,.66,.95],uMod:[.75,1,.35,0],uPackT:[1.0,.82,.74],uBowP:.7,uStrawT:[1.0,.78,.58],uHairD:.6});
  const L={uPano:sk.uSk,uPanoR:[rad(85),rad(-2),rad(54)],uSun:V.norm(skyDir(46,16)),uSunC:[4.8,3.3,2.4],uSky:[.36,.45,.86],uHor:[.46,.40,.64],uGnd:[.09,.10,.30],uL2:V.norm([-.6,.4,.5]),uL2C:[.42,.44,.72],uEnvI:.4};
  D3.clean();L.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,L);const mr=D3.mirror([it],cam,pc,L,t);
  D3.clean();this.wave.update(t*.55);D3.clean();D3.back(this,f,cam,pc,U);
  const y=rad(spline(TRACKS.cam.J,f)[2]),dm=spline(this.DM,f),az=seaView(cam);az[2]=min(1.566,az[2]+.25);
  this.sea.use({uJy:JX?STORMSEA.over():0,...U,...this.wave.uni(),...D3.sea,uGlint:[mix(.80,.44,e0),mix(.49,.23,e0),mix(.42,.12,e0),mix(.006,.003,e0)],uSeaA:[1.2,1.35,.70],uCalm:[cam.pos[0]+sin(y)*1.2,cam.pos[2]-cos(y)*1.2,.35,1.8],uReC:[1.24,1.50,1.58],uAz:az,uMir:this.mir.tex[0],uMirD:60,uSkyR:sk.env,uMirL:Math.log2(512/(H/4*cam.F)),uFo:D3.fo,uSunD:this.sunD,uDm:[cos(y),sin(y),dm[1],dm[2]],uDk:[dm[0],dm[3],.50,this.V*(f+26)],uLat:this.V,uWay:this.way(f),uMirR:mr,uMrK:[1.6,1.1],
   uHnd:this.cH.line(typeof QOV!=='undefined'&&QOV?min(f,2512):f,this.wH),uHk:[1.3,.013,.014,0],uTl:this.cT.line(typeof QOV!=='undefined'&&QOV?min(f,2512):f,this.wT),uTk:[1,.10,.105,.10],uAdv:this.V*(f-2396),uChurn:.25,...(this.dW||{})});seaGrid().draw();
  P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);drawObjects([it],cam,pc,L,t);
  const sp={sun:this.sunD,amb:D(234,226,246),lit:[.38,.31,.28],shade:D(134,148,204),shut:.2,...(this.dP||{})},JR=JX||JOURNEY;
  if(JR){sp.amb=sp.amb.map((v,i)=>v*[.50,.53,.60][i]);sp.lit=sp.lit.map(v=>v*.35);sp.shade=sp.shade.map(v=>v*.62);FRONT.spray(sp);}   // the flight only: grey rain light on the water she throws up, and the plume low and even, for it stands right before the lens
  // depth at which the picture is split: hand and tail
  const h=this.cH.dir(f),q=this.cT.dir(f),zd=p=>(p[0]-cam.pos[0])*-cam.w[8]+cam.pos[1]*cam.w[9]+(p[1]-cam.pos[2])*-cam.w[10],W1=a=>spline(this.WH,max(2396,f-a))[0],W2=a=>spline(this.WP,max(2396,f-a))[0],vol=(v,p,s,part,r,k=1)=>v.draw(f,cam,U,{...sp,at:[p[0],0,p[1]],k,hd:[p[2],p[3]],cv:p[4],V:this.V,s,z0:zd(p)-.05,part,hh:a=>JR&&v===this.plB?.40:spline(this.PH,max(2396,f-a))[0],...(this.dV||{})},r);
  const spl=(part,r)=>{if(this.dS||JR)return;/* the one flight: she flies over the waves of the storm there (68g_storm_sea.js), nothing of her touches the water */vol(this.plA,q,a=>(JR?.35:1)*W2(a)*(1-sstep(2438,2446,f-a)),part,r);vol(this.plB,[q[0]-q[2]*.40,q[1]-q[3]*.40,q[2],q[3],q[4]],a=>JR?.27*sstep(2432,2462,f-a):W2(a)*sstep(2438,2446,f-a),part,r);vol(this.vol,h,W1,part,r);r.bind();this.spray.draw(f,cam,pc,{...sp,part,z0:2.3});};
  return{rt:composite(P.env,P.fg,{dot:1,k:this.dK!=null?this.dK:.40,seed:floor(f),n:32,fuzz:2.6,over:r=>spl(1,r),post:r=>spl(2,r)}),grade:{bloom:.06,th:.95,vig:.40,con:.06,sat:1.0}};}
};
