// ---------- the land of the take-off (world T) and of the train (world I): ONE place ----------
// Heights, firs, sky, mist and light are the train scene's own (36_train.js), so that nothing changes between the two. "Land" axes are world I's: the line runs along z (she flies
// towards -z), y = 0 at the rail top, metres. The farm stands on a high meadow; the meadow ends at the edge of the misty valley, where the line runs out on to the viaduct.
// ALP.ground(x,z)  height in world T's axes, 0 at the farm      ALP.top(x,z)  tree tops over the valley, land axes
// ALP.dir(d)       a direction from the land's axes to T's      ALP.eye(c)    a camera of world T in the land's axes
const ALP=(()=>{
 const YR=-9.5;   // the rail top, seen from the farm
 let L=null,busy=0;
 const plan=()=>{if(L)return L;if(busy)throw new Error('ALP: the plan needs itself');busy=1;const d=CROSS.data(true),m=M.mul(CROSS.frameM(CROSS.E),M.tr(0,0,iShift(2208)));busy=0;return L={d,m,inv:M.invRigid(m)};};
 // crests that world I does not know: [x,z,height of the tree tops]; a, b, w as in 36_train.js
 const RID=[
  // the forest behind the line and the first mountain over it
  {p:[[150,760,40],[175,560,52],[200,380,66],[235,220,70],[270,90,60],[330,-30,34],[390,-120,4]],a:.34,b:.50,w:34},
  {p:[[560,1100,190],[600,820,235],[640,560,262],[690,330,240],[760,120,205],[850,-60,190],[930,-230,214],[1010,-420,176],[1080,-620,150]],a:.42,b:.56,w:60},
  {p:[[330,900,96],[372,640,120],[420,430,132],[470,250,112],[520,90,72],[575,-40,30]],a:.36,b:.52,w:40},
  // the great blue wall in the distance
  {p:[[1500,1400,330],[1650,900,420],[1740,480,372],[1820,120,452],[1900,-260,398],[1960,-640,470],[1840,-1010,300],[1760,-1330,120],[1680,-1500,-40]],a:.5,b:.62,w:110},
  // the forest behind the farm
  {p:[[-700,520,120],[-560,420,86],[-470,330,50],[-430,250,26]],a:.34,b:.46,w:36},
  {p:[[-420,560,70],[-240,640,84],[-60,690,64],[60,720,46]],a:.30,b:.44,w:34},
  {p:[[-980,200,150],[-1150,-120,190],[-1240,-460,240],[-1200,-800,260]],a:.45,b:.55,w:80}];
 // where the meadow breaks off: z of its edge over x
 const edge=x=>54+16*sstep(-90,-250,x)-10*sstep(-300,-420,x)+9*(noise3(x/47,3.7,1.1)-.5)*sstep(-26,-60,x)+5*(noise3(x/17,9.2,4.1)-.5)*sstep(-26,-60,x);
 // tops of the trees, without the meadow. A crest that is too far away to count is left out
 let BB=null;const boxes=()=>BB||=[...IRID,...RID].map(r=>{const X=r.p.map(q=>q[0]),Z=r.p.map(q=>q[1]),m=(max(...r.p.map(q=>q[2]))+100)/r.b+r.w;return[r,min(...X)-m,max(...X)+m,min(...Z)-m,max(...Z)+m];});
 function top(x,z){let s=0;const k=4;for(const[r,x0,x1,z0,z1]of boxes())if(x>x0&&x<x1&&z>z0&&z<z1)s+=exp(iSeg(r,x,z)/k);
  const n=(noise3(x/95+3,1.7,z/95)-.5)*20+(noise3(x/38,5.3,z/38)-.5)*9+(noise3(x/15,9.1,z/15)-.5)*3.5;return k*Math.log(s*exp(n*.42/k)+exp((-46+n*.55)/k));}
 // the meadow itself: gently rolling, falling from the farm to the line
 const flat=(x,z)=>{const d=Math.hypot(x+329,z-128),far=sstep(26,90,d),u=sstep(-300,-20,x);let y=mix(-YR,-.62,u*u*(3-2*u)*.0+sstep(-290,-14,x));
  y+=far*(1-sstep(-60,-12,x)*sstep(330,60,z)*.92)*((noise3(x/62,1.3,z/62)-.5)*5.2+(noise3(x/27,6.4,z/27)-.5)*1.5);
  y+=.045*max(0,z-190)*(1-sstep(-120,-20,x)*.75);   // it rises gently to the forest behind
  y+=14*sstep(24,110,x)*sstep(20,150,z);            // and beyond the line
  return y;};
 // how much of the meadow there is: 1 on it, 0 in the valley and in the forest
 const lawn=(x,z)=>{const e=edge(x),l=sstep(e-9,e+1,z),b=sstep(70+22*noise3(z/40,2.2,8.8),40+16*noise3(z/40,2.2,8.8),x)*sstep(-545,-500,x+18*noise3(z/50,4,4)),
   back=sstep(0,-30,z-(330+90*sstep(-330,-130,x)*sstep(20,-60,x)+34*(noise3(x/45,7.1,2.9)-.5)));return l*b*back;};
 // height of the ground, land axes: on the meadow the turf, elsewhere the forest floor under the crowns
 function land(x,z){const e=edge(x),f=flat(x,z);if(z>e+2&&x<15&&x>-470&&z<270)return f;const t=top(x,z)-mix(10.5,7,iSurv(x,z))-1.4;
  // the slope below the edge: a short steep face, then the wooded slope down into the valley
  const under=z<e?f-1.2*(e-z)-.030*(e-z)**2:f,w=lawn(x,z);if(z<e+2)return mix(max(t,min(under,f)),f,sstep(e-3.5,e+1.5,z)*sstep(80,45,x)*sstep(-545,-500,x));
  return mix(max(t,f-3),f,sstep(0,.8,w));}
 const T0=(x,z)=>{const p=plan(),q=M.pt(p.inv,[x,0,z]);return land(q[0],q[2])+YR;};
 // the farm stands on level ground
 const ground=(x,z)=>{const r=Math.hypot(x,z);if(r<14)return 0;const k=sstep(14,34,r);return T0(x,z)*k;};
 const dir=d=>V.norm(M.dir(plan().m,d)),eye=c=>{const p=plan();return{pos:M.pt(p.inv,c.pos),w:M.mul(p.inv,c.w),view:M.mul(c.view,p.m),vp:M.mul(c.vp,p.m),F:c.F};};
 // ---- the forest that world I does not have: beyond its map, and where only the eyes of the take-off look
 const EYE=[7500,7690,7730,7760,7790,7820,7850,7880,7910,7940,7965,7990];
 // over: the forest as seen from the flight over the treetops (world V): she comes much closer to the mountains there, so the trees stand close together and have their full size
 function forest(over,ey){const R=rng(over?7213:9091),L=[],E=ey?ey.map(p=>M.pt(plan().inv,p)):over?over.map(f=>CANOPY.eye(f)):EYE.map(f=>M.pt(plan().inv,TAKEOFF.cam(f).pos)),S=16,X0=-1900,Z0=-2300,NX=256,NZ=250,H=new Float32Array(NX*NZ);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*S,z=Z0+j*S;H[j*NX+i]=lawn(x,z)>.5?land(x,z)+5:max(top(x,z),land(x,z)+5);}
  const at=(x,z)=>{const u=clamp((x-X0)/S,0,NX-1.001),v=clamp((z-Z0)/S,0,NZ-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=j*NX+i;return mix(mix(H[o],H[o+1],a),mix(H[o+NX],H[o+NX+1],a),b);};
  const see=(x,y,z)=>{for(const e of E){const dx=x-e[0],dy=y-e[1],dz=z-e[2],l=Math.hypot(dx,dz);let ok=true;for(let k=1;k<40;k++){const t=1-k*k/1600*.97,X=e[0]+dx*t,Z=e[2]+dz*t;if(l*(1-t)<9)continue;if(e[1]+dy*t<at(X,Z)-6){ok=false;break;}}if(ok)return true;}return false;};
  const own=SCENES.I.see;
  for(const[s,r0,r1]of over?[[5,0,300],[5.6,300,650],[6.4,650,1000],[9,1000,1500],[15,1500,2900]]:ey?[[4.7,0,170],[5.4,170,420],[6.6,420,800],[8.8,800,1300],[14,1300,2900]]:[[4.7,0,170],[5.4,170,420],[7.2,420,800],[11,800,1300],[17,1300,2900]])for(let z=1000;z>-2290;z-=s)for(let x=-1700;x<2080;x+=s){let d=1e9;for(const e of E)d=min(d,Math.hypot(x-e[0],z-e[2]));if(d<r0||d>=r1)continue;
    const X=x+(R()-.5)*s*.95,Z=z+(R()-.5)*s*.95,q=R(),w=R(),u=R(),e=R(),lw=lawn(X,Z),tl=CANOPY.tall(X,Z)>0,gap=tl&&!over&&X<-12&&X>-120&&Z>-60;/* the slope below the meadow's edge: the tall wood of the later flight stands there, but it is drawn only when she has long passed; till then ordinary trees */if(tl&&!gap||lw>.35||(Z>40&&abs(X)<10)||(Z>30&&Z<62&&abs(X)<7))continue;if(!gap&&!see(X,at(X,Z)+4,Z))continue;const g=land(X,Z),T=top(X,Z),slope=T<g+4,hgt=slope?g+9:T;
    if(!gap&&X>-697&&X<(over?598:602)&&Z<21&&Z>(over?-1288:-1292)&&T-iTop(X,Z)<1&&(over||own&&own(X,T+3,Z)))continue;
    const cf=noise3(X/44+20,2.2,Z/44)*.60+noise3(X/14,8.1,Z/14)*.40,bf=noise3(X/50,14.4,Z/50)*.6+noise3(X/18,18.8,Z/18)*.4,big=noise3(X/33,31.1,Z/33),zs=over?mix(1,1.35,sstep(900,1500,d)):ey?mix(1,1.4,sstep(700,1500,d)):mix(1,.55,sstep(160,650,d))*(d>1200?1.55:1),rim=sstep(.0,.35,lw),mm=iMist(X,Z,hgt),
     kind=cf+(q-.5)*.56+.14*(1-rim)>.50?0:bf+(u-.5)*.46+.3*rim>.56?1:2,cl=sstep(.36,.60,noise3(X/110+9,6.1,Z/110)),sl=(at(X-9,Z)-at(X+9,Z))*.020+(at(X,Z-9)-at(X,Z+9))*-.019,sun=(.20+1.15*cl)*(.45+1.0*w*w)*clamp(.95+sl*1.1,.35,1.5),
     h=(kind===0?mix(12,20.5,u**1.4*.75+.25*w)*(.72+.56*big):kind===1?mix(9.5,14.5,w)*1.05:mix(10,14.5,w)*1.05)*zs*(slope?.82:1)*mix(1,.72,rim),foot=g-.6;
    L.push([X,foot,Z,h,kind===0?floor(q*6.999):kind===1||e>.6?7+floor(q*2.999):10+floor(q*1.999),kind===0?.10+.40*w*w:kind===1?.50+.38*u:.20+.62*u*u,sun,max(mm[0]*sstep(40,-10,Z),wisp(X,Z,hgt)),kind===0?mix(.88,1.16,e):kind===1?mix(1.1,1.55,e):mix(1.35,1.9,e),mm[1]*sstep(60,10,Z),0,d]);}
  // single leaf trees on the meadow (put there by 38g_crossing.js), the train scene's own round crowns
  for(const[x,z,h,k]of extra){const cl=.75+.5*hash1(k*3.1);L.push([x,land(x,z)-.35,z,h,7+floor(hash1(k)*2.999),.40+.45*hash1(k+5),cl,0,1.12+.35*hash1(k+9),0,0,1]);}
  L.sort((a,b)=>a[11]-b[11]);const o=new Float32Array(L.length*11);L.forEach((l,i)=>{for(let k=0;k<11;k++)o[i*11+k]=l[k];});P[ey?'nn':over?'nv':'nt']=L.length;
  return new Mesh(new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),[2],[0,1,2,1,3,2],o,[4,4,3]);}
 // mist torn along the slopes behind the line, in level bands
 const wisp=(x,z,y)=>x<330?0:.92*sstep(.50,.70,noise3(x/170+4,y/26,z/150)*.65+noise3(x/60,y/14+7,z/52)*.35)*sstep(330,420,x)*sstep(210,120,y);
 // ---- the ground: a net that is fine where she flies; world T's axes, with [light, meadow]
 function net(){const line=(...S)=>{const o=[S[0][0]];for(const[a,b,s]of S){const n=Math.round((b-a)/s);for(let i=1;i<=n;i++)o.push(a+(b-a)*i/n);}return o;},
   xs=line([-1900,-900,40],[-900,-460,16],[-460,60,2.6],[60,240,8],[240,1000,20],[1000,2200,48]),zs=line([-2300,-900,50],[-900,-160,20],[-160,20,7],[20,36,3],[36,72,1.2],[72,150,2.6],[150,350,6],[350,1100,24]),nx=xs.length,nz=zs.length,
   p=plan(),S=ISUN,v=new Float32Array(nx*nz*8),h=new Float32Array(nx*nz),sk=new Uint8Array(nx*nz),ix=[];
  const g=(x,z)=>{const q=M.pt(p.m,[x,0,z]);return ground(q[0],q[2])-YR;};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=xs[i],z=zs[j],o=j*nx+i;h[o]=g(x,z);sk[o]=x>-690&&x<590&&z<16&&z>-1285&&top(x,z)-iTop(x,z)<.6?1:0;}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=xs[i],z=zs[j],o=j*nx+i,a=max(i-1,0),b=min(i+1,nx-1),c=max(j-1,0),d=min(j+1,nz-1),n=M.dir(p.m,V.norm([(h[j*nx+a]-h[j*nx+b])/(xs[b]-xs[a]),1,(h[c*nx+i]-h[d*nx+i])/(zs[d]-zs[c])])),lw=lawn(x,z);let sh=1;
    if(lw>.1)for(const t of[3,6,10,15,21]){const X=x+S[0]*t*1.1,Z=z+S[2]*t*1.1;if(lawn(X,Z)<.35&&max(top(X,Z),land(X,Z)+11)>h[o]+S[1]*t*1.1)sh=min(sh,.25+t*.012);}
    const w=M.pt(p.m,[x,h[o],z]);v.set([...w,...V.norm(n),sh,lw],o*8);}
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;if(sk[a]&&sk[a+1]&&sk[a+nx]&&sk[a+nx+1])continue;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
  return new Mesh(v,[3,3,2],ix);}
 const P={nt:0,get over(){return P.ov||=forest([8200,8216,8232,8246,8260,8275,8290,8310,8330,8350]);}};
 const extra=[],plant=(x,z,h)=>extra.push([x,z,h,extra.length+1]);
 const init=()=>{if(P.net)return;P.net=PATHMAP.wrap(net());P.trees=forest();};
 // ---- drawing: everything of world I that stands still is drawn in the train's own axes, as in world I
 const sh=f=>iShift(2208)-(CROSS.Ox(f)-CROSS.Ox(CROSS.E));
 const base=(f,fp,c,pc)=>({uLow:iLow,uVP:c.vp,uPVP:pc.vp,uSh:sh(f),uShP:sh(fp),uEye:c.pos,uHz:D(52,136,198),uMs:D(224,232,245),uMv:D(116,172,186),uSunD:ISUN,uSunC:[.86,.80,.70],...LIVESKY.shade('A',LIVESKY.n(),.72),uTS:SCENES.I.shTex,uTM:SCENES.I.sm,uT:(f-5794)/30});
 const world={
  sky(cc,pp,t){const I=SCENES.I;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(I.sky,{...camU(cc,pp,t),...LIVESKY.uni('A',cc,LIVESKY.n()),uFar:0});},
  land(b,wood){const I=SCENES.I;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);I.br.use(b);I.bay.draw();I.tr.use({...b,uWm:IMT.wm,uAt:I.atlas,uTc:TCOL});CANOPY.wood().mesh.draw();(wood||P.trees).draw();gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true);I.gr.use({...b,uCut:[0,0,0,0]});I.ground.draw();}};
 // the ground of the land seen from world I (its camera, its picture f)
 const under=(f,cc,pc)=>{const T=SCENES.T,m=q=>{const A=M.mul(plan().m,M.tr(0,0,-iShift(q)));return A;},a=m(f),b=m(f-.5),c={pos:M.pt(a,cc.pos),vp:M.mul(cc.vp,M.invRigid(a)),w:M.mul(a,cc.w),view:M.mul(cc.view,M.invRigid(a)),F:cc.F},d={pos:M.pt(b,pc.pos),vp:M.mul(pc.vp,M.invRigid(b)),w:M.mul(b,pc.w),view:M.mul(pc.view,M.invRigid(b)),F:pc.F};
  T.ground.use({...camU(c,d,f/30),...TAKEOFF.light(0),...LIVESKY.shade('A',LIVESKY.n(),1,toTrain()),...GLADE.U,uFr:9e3,uHer:[0,-999,0],uMagic:0,uCloudY:0,uDoor:[0,0],uRing:new Float32Array(TAKEOFF.ring(8002).flat())});P.net.draw();};
 // clouds in the sky and mist in the valley, laid over the finished picture of the land
 const air=(f,fp,cc,pp,scene,over)=>{const s=SCENES.I.steam;s.land(f-5794,cc,pp,SCENES.I.fog,sh(f),sh(fp),scene,{F:cc.F,w:W,h:H});over.bind();s.over(scene,{w:W,h:H});};
 let TT=null;const toTrain=()=>TT||=M.mul(M.tr(0,0,-sh(7800)),M.invRigid(CROSS.frameM(7800)));   // from the axes of the farm and the road to those of the land beside the train (the same at all times)
 return{YR,RID,P,plant,init,sh,toTrain,base,world,air,under,forest,net,plan,edge,top,flat,lawn,land,ground,dir,eye,toLand:p=>M.pt(plan().inv,p),toT:p=>M.pt(plan().m,p)};})();
