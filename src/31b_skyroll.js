// ---------- Shot H (and N): upside down between the sea and a deck of storm cloud ----------
// World: y up, sun low at azimuth 0. The camera looks along the flight (55 degrees to the right of the sun) and is rolled over, so the sea is at the top of the picture.
// Angles "in the picture" are measured round the point she flies to: 0 = right end of the horizon (sun side), 90 = sea side, 270 = cloud deck.
// Sky, sea and clouds: 29b_storm_layers.js with the measured tables storm_H.bin.gz, storm_N.bin.gz.
// camera from the pixel the flight points at, the slope of the horizon there and the heading; up -1: rolled over
function axisCam(F,fx,fy,deg,yaw,up){const c=V.norm([(fx/640-1)*ASP/F,(1-fy/360)/F,-1]),g=rad(deg),h=[cos(g),sin(g),0];let n=V.norm(V.cross(c,h));if(n[1]*cos(g)-n[0]*sin(g)<0)n=V.mul(n,-1);
 const u=V.mul(n,up),r=V.cross(c,u),f=[sin(yaw),0,-cos(yaw)],w=V.cross(f,[0,1,0]),m=M.id();for(let i=0;i<3;i++)for(let j=0;j<3;j++)m[i*4+j]=w[j]*r[i]+(j===1?1:0)*u[i]+f[j]*c[i];return mkCam(m,[0,0,0],F,.02,400);}
// small surroundings map for the light on the rider
const FS_ROLLPANO=G_NOISE+G_D+`in vec2 uv;uniform vec3 uPanoR,uSun,uFd,uRt;out vec4 o;void main(){float az=(uv.x*2.-1.)*uPanoR.x,el=mix(uPanoR.y,uPanoR.z,uv.y);vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));float g=degrees(acos(clamp(dot(d,uSun),-1.,1.))),w=smoothstep(110.,20.,g);
 vec3 c=mix(mix(D(150.,140.,200.),D(236.,200.,196.),w),mix(D(16.,44.,120.),D(96.,80.,140.),w),smoothstep(0.,.5,-d.y));c=mix(c,mix(D(120.,106.,176.),D(196.,150.,176.),w),smoothstep(0.,.4,d.y));o=vec4(c+vec3(2.4,1.8,1.3)*exp(-pow(g/16.,1.4)),1.);}`;
// ---------- soft glowing lines in screen pixels: speed streaks ----------
const VS_GLOW=`#version 300 es
layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;out vec2 vQ;flat out vec4 v1,v2;flat out float vL;void main(){int k=int[6](0,1,2,2,1,3)[gl_VertexID%6];vec2 a=a0.xy,b=a0.zw,d=b-a;float l=max(length(d),.01);d/=l;vec2 n=vec2(-d.y,d.x);float r=a1.x*(1.+a1.z*3.)+1.5;float s=(k&1)==0?-r:l+r,t=(k&2)==0?-r:r;vQ=vec2(s,t);vL=l;v1=a1;v2=a2;vec2 p=a+d*s+n*t;gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,0.,1.);}`;
const FS_GLOW=`in vec2 vQ;flat in vec4 v1,v2;flat in float vL;out vec4 o;void main(){float t=clamp(vQ.x/vL,0.,1.),x=max(abs(vQ.x-vL*.5)-vL*.5,0.),r=length(vec2(x,vQ.y)),w=v1.x*mix(1.,v1.w,t);float a=v1.z>1.5?exp(-r*r/(w*w*4.)):smoothstep(w+.8,max(w-.8,0.),r)*min(1.,w)+v1.z*.30*exp(-r*r/(w*w*6.+4.));a*=v2.w>0.?smoothstep(0.,v2.w,t)*smoothstep(1.,1.-v2.w,t):1.;o=vec4(v2.rgb*a*v1.y,0.);}`;
class GlowLines{constructor(n=900){this.n=n;this.buf=new Float32Array(n*12);this.vao=gl.createVertexArray();this.vb=gl.createBuffer();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,this.buf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);GlowLines.p=GlowLines.p||new Prog('glowl',FS_GLOW,VS_GLOW);}
 // list of [x0,y0,x1,y1 (1280x720 px), half width, strength, glow, taper, [r,g,b], soft ends 0..0.5]
 draw(L){if(!L.length)return;L=L.slice(0,this.n);L.forEach((q,i)=>this.buf.set([q[0],q[1],q[2],q[3],q[4],q[5],q[6]||0,q[7]==null?1:q[7],...q[8],q[9]||0],i*12));gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.buf,0,L.length*12);GlowLines.p.use({});blendAdd();gl.bindVertexArray(this.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,6,L.length);gl.bindVertexArray(null);gl.disable(gl.BLEND);}}
const humpJ=(a,b,c,d,f)=>sstep(a,b,f)*(1-sstep(c,d,f));   // up from a to b, down from c to d
// lightning of shot H (31a_lightning.js): at: picture of the return stroke, p: its way from the dark cloud to the horizon, [right, towards the sea] in px from the point she flies to with the horizon level
// cell: the storm cloud it comes from [place, size, strength, flatness]. One at a time, each on the dark side of the sky, more often as she turns over
const BOLTH=[{at:2035,haze:.9,drawn:45,seed:3,p:[[-452,268],[-428,158],[-468,74],[-450,9]],w:.95,I:.85,veil:.16,cell:[[-445,250,150,1,1.5],[-330,215,95,.8,1.4]]},
 {at:2079,haze:.9,drawn:55,seed:5,p:[[-556,232],[-520,130],[-548,52],[-536,7]],w:.75,I:.7,veil:.16,re:[[0,1],[4.1,.7],[8.2,.4]],cell:[[-560,215,125,1,1.5],[-450,180,80,.8,1.3]]},
 {at:2121,haze:.9,drawn:80,seed:7,p:[[-262,402],[-214,268],[-262,150],[-222,62],[-238,12]],w:1.25,I:1,veil:.15,cell:[[-255,385,185,1,1.3],[-120,330,120,.8,1.2]]},
 {at:2143,haze:.9,drawn:110,seed:12,p:[[-322,452],[-286,290],[-338,150],[-306,16]],w:1.1,I:.9,veil:.16,re:[[0,1],[2.4,.75],[6.1,.5]],cell:[[-330,430,190,.72,1.2],[-180,520,120,.5,1.3]]},
 {at:2163,haze:.9,drawn:120,seed:16,p:[[-108,548],[-150,384],[-104,226],[-146,96],[-126,16]],w:1.3,I:1,veil:.14,cell:[[-120,520,210,.75,1.2],[-270,440,140,.6,1.2]]},
 {at:2183,haze:.9,drawn:110,seed:20,p:[[-262,470],[-228,320],[-282,168],[-248,18]],w:1.05,I:.85,veil:.16,re:[[0,1],[3.1,.8],[7.4,.45]],cell:[[-260,450,190,.72,1.2],[-380,400,110,.5,1.3]]},
 {at:2198,haze:.9,drawn:120,seed:26,p:[[-150,560],[-196,370],[-152,190],[-178,18]],w:1.25,I:1,veil:.15,cell:[[-160,530,210,.72,1.2],[-300,480,130,.5,1.3]]}];
SCENES.H={F0:2000,F1:2208,yaw:rad(55),data:'storm_H.bin',
 // the measured course of the camera without its shaking
 cam(f){const q=spline(this.calm||(this.calm=calmKeys(TRACKS.cam[this.track],10)),f),r=this.rolled(f);if(!r)return q;const c=cos(rad(r)),s=sin(rad(r)),x=q[0]-640,y=q[1]-360;return[640+x*c+y*s,360-x*s+y*c,q[2]+r];},track:'H',
 // the journey only: the camera turned about its axis against the clip, degrees. H: the sea below her from the start, and a gentle bank in place of the quarter turn at the end
 turnJ:f=>180-68*glide5(2108,2176,f),
 rolled(f){return JOURNEY||JX?this.turnJ(f):0;},
 // axes of the picture frame in camera space: right along the horizon, towards the sea, along the flight
 axes(f){return this.axesOf(...this.cam(f));},
 axesOf(x,y,g){const c=V.norm([(x-640)/STORMF,(360-y)/STORMF,-1]),a=rad(g),h=[cos(a),sin(a),0];let n=V.norm(V.cross(c,h));if(n[1]*cos(a)-n[0]*sin(a)<0)n=V.mul(n,-1);return[V.cross(c,n),n,c];},
 // place over the coast map (x, z, height) and the axes the coast is seen with
 ground(f){const g=spline(this.gnd,f);return{o:[g[1]||0,g[0],1],Q:this.axes(f)};},
 // way flown [sea side, deck side], in units of the distance to the cloud layers; speeds measured in the clip
 // (in the journey the clouds above her keep one speed: at the pace of the clip the bright ones would flash past overhead, several a second)
 run(f){const j=(JOURNEY||JX)&&this.speedJ?'wayJ':'way0',T=this[j]||(this[j]=(j==='wayJ'?this.speedJ:this.speed).map(K=>{const o=[0];for(let g=this.F0-10;g<this.F1+10;g++)o.push(o[o.length-1]+linKeys(K,g+.5));return o;})),x=f-this.F0+10,i=clamp(floor(x),0,T[0].length-2),q=typeof QOV!=='undefined'&&QOV;return T.map(t=>mix(t[i],t[i+1],q?x-i:clamp(x-i)));},
 init(q){this.sun=azel(0,4);this.fd=[sin(this.yaw),0,-cos(this.yaw)];this.rt=V.cross(this.fd,[0,1,0]);this.way0=null;this.sk=new StormLayers(this.data);this.lines=new GlowLines(4000);this.isle=assetTex(this.map[0],{aniso:4});
  this.pano=bakePano(new Prog('rollpano',FS_ROLLPANO),512,256,[rad(180),rad(-90),rad(90)],{uSun:this.sun,uFd:this.fd,uRt:this.rt},4);},
 // the coast [strength, opacity, brightness from which the clouds start to hide it, and where they hide it fully]
 landAt(f){const L=this.land;return[L[0],L[1],L[2],L[3]];},
 // colour added to the lit clouds: the clip turns more orange from 2140 to 2170
 warmth(f){const k=sstep(2106,2150,f)*sstep(2206,2162,f);return[.03*k,-.004*k,-.042*k];},
 // 1: the right part of the coast map is left out where she starts, there it is under haze
 cut:1,
 // frame at which a streak that started at z0 came out of the distance Lz (they are carried at 1.3 times the way of the sea side)
 born(o){return(z0,Lz)=>{const w=(z0+Lz*(Math.ceil((o*1.3-z0)/Lz)-1))/1.3;let a=this.F0-10,b=this.F1+9;if(this.run(a)[0]>=w)return a;for(let i=0;i<10;i++){const m=(a+b)/2;this.run(m)[0]<w?a=m:b=m;}return b;};},
 // lightning of picture f (31a_lightning.js). In the journey the storm lies behind her here: no lightning in the sunset sky
 bolt(f,toS){return JOURNEY||JX||!this.bolts?null:LIGHTN.at(this.bolts,f,toS,this.cam(f)[2]);},
 // places that darken the clouds [px, px, radius, strength below 0]
 shades(){return[];},
 // its light on her, from the side of the strike
 boltLight(B,L,it,cam){if(!B||!B.dir||!(B.glow>.01))return;const k=min(1,B.glow),q=M.pt(cam.view,M.pt(it.m,[0,.25,.25])),F=cam.F,hx=640+q[0]/-q[2]*F*360,hy=360-q[1]/-q[2]*F*360,d=V.norm([B.dir[0]-hx,hy-B.dir[1],-260]);L.uL2=V.norm(V.mix(L.uL2,V.norm(M.dir(cam.w,d)),k));L.uL2C=V.add(V.mul(L.uL2C,1-.5*k),V.mul([3.0,2.8,5.0],k));},
 // the journey only: sun, gold and weather over the same sky (FS_STORMJ). sunJ: [azimuth, height (below 0: over the horizon)], how strong [sun, golden edges, rain, far lightning]
 sunJ:[44,-5],powJ:f=>[.42,.16,.9,.30*(humpJ(2040,2052,2054,2076,f)+humpJ(2108,2120,2122,2146,f)+humpJ(2176,2188,2190,2212,f))],placeJ:[-34,-5,-22,30],
 lightJ(f){if(!(JOURNEY||JX))return{};const[a,e]=this.sunJ.map(rad);return{uJs:[cos(e)*sin(a),sin(e),cos(e)*cos(a)],uJa:this.powJ(f),uJl:this.placeJ,uEnd:this.endJ?this.endJ(f):0};},
 // and the same sun on her: from ahead, along her edge
 gildJ(f,cam,Q,Lt){const J=this.lightJ(f);if(!J.uJs)return;const s=J.uJs,k=J.uJa[0];Lt.uL2=V.norm(M.dir(cam.w,[0,1,2].map(i=>Q[0][i]*s[0]+Q[1][i]*s[1]+Q[2][i]*s[2])));Lt.uL2C=V.mix(Lt.uL2C,[10.5,6.6,2.7],min(1,k));},
 at(f){const[x,y,g]=this.cam(f);return axisCam(focal('H'),x,y,g,this.yaw,-1);},
 frame(f,t){const P=POST,S=this,p1=typeof QOV!=='undefined'&&QOV?f-1:max(S.F0,f-1),cam=S.at(f),pc=S.at(p1),o=S.run(f),sh=linKeys(S.shutter,f)*(JOURNEY||JX?.6*(1-.62*(this.endJ?this.endJ(f):0)):1),o0=S.run(f-sh/2),o1=S.run(f+sh/2),Q=S.axes(f),[cx,cy,cg]=S.cam(f),c=cos(rad(cg)),s=sin(rad(cg)),toS=(x,y)=>[cx+x*c-y*s,cy-(x*s+y*c)],gl4=S.shades(f,toS),B=S.bolt(f,toS);while(gl4.length<4)gl4.push([0,0,1,0]);const G=S.ground(f),G0=S.ground(f-.4).o,G1=S.ground(f+.4).o;
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);P.env.bind();
  S.sk.draw((f-S.F0)/(S.F1-S.F0),{uRun:[o[0],o[1],o1[0]-o0[0],o1[1]-o0[1]],uX:Q[0],uY:Q[1],uZ:Q[2],uIsle:S.isle,uGX:G.Q[0],uGY:G.Q[1],uGZ:G.Q[2],uMap:S.map.slice(1),uGo:G.o,uGv:[G1[0]-G0[0],G1[1]-G0[1],S.cut,0],uLand:S.landAt(f),uLg:S.tint,uFl:gl4.slice(0,4).flat(),uFc:[.62,.42,1.0],uWarm:S.warmth(f),...S.lightJ(f),...StormLayers.fronts(S,f,toS)},S.calmed(f));LIGHTN.clouds(B,P.env,[cx,cy]);
  // speed streaks: thin threads of mist that rush past her, stretched along the flight
  const st=[],bo=S.born(o[0]);{const R=rng(97),n=70,Lz=11;for(let i=0;i<n;i++){const an=R()*6.283,rr=.9+3.2*R(),z0=R()*Lz,ln=rr*(.6+2.*R()*R()),w=R(),ph=R(),z=((z0-o[0]*1.3)%Lz+Lz)%Lz,za=z+ln,zb=max(z,.32),am=S.streak(bo(z0,Lz)),jy=JOURNEY;if(za<.5||rr/zb<.28||rr/za>1.4||ph>am*(jy?.5:1))continue;const X=Math.cos(an)*rr*514,Y=Math.sin(an)*rr*514,zc=jy?mix(za,zb,.45):zb,a0=toS(X/za,Y/za),b0=toS(X/zc,Y/zc);st.push([...a0,...b0,(.45+1.0*w*w)*(jy?1.8:1),(.05+.13*w*w)*sstep(.28,.5,rr/zb)*(jy?.35:1),0,2.2,[.80,.76,1.05],.5]);}}
  const Lt=S.light(f,cam),it=S.girl(f,cam,pc,t);S.gildJ(f,cam,Q,Lt);S.boltLight(B,Lt,it,cam);Lt.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,Lt);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);drawObjects([it],cam,pc,Lt,t);if(JOURNEY&&S.birdsJ)S.birdsJ(it,cam,Lt);
  const lit=LIGHTN.draw(B),rt=composite(P.env,P.fg,{dot:1,k:0,seed:floor(f),over:()=>{S.lines.draw(st);if(lit)LIGHTN.add();},fuzz:3.2,haze:.015,hazeC:D(200,176,206)});
  return{rt,grade:{bloom:.05,th:1.15,con:0,sat:1,vig:0,sharp:.35}};},
 // in the journey the low clouds rush past: less contrast between cloud and sea there, else the light flickers
 calmed(f){const P=this.puffs,k=!JOURNEY?0:this.F0===2000?sstep(2000,2025,f)*(1-sstep(2172,2204,f)):this.F0===3227?1:0;if(!k)return P;const d=a=>a.map(v=>v*(1-.78*k));return{...P,deep:d(P.deep),light:d(P.light),edge:P.edge.map(v=>v*(1+1.6*k))};},
 // light on the rider: direction right in the picture, up in it, towards the camera
 lw(x,y,z,c=null,r=0){const S=this;if(r){const k=cos(rad(r)),n=sin(rad(r));[x,y]=[x*k+y*n,y*k-x*n];}return V.norm([S.rt[0]*-x+S.fd[0]*z,-y,S.rt[2]*-x+S.fd[2]*z]);},
 light(f){const lw=(x,y,z)=>this.lw(x,y,z,null,this.rolled(f));return{uPano:this.pano.tex,uPanoR:this.pano.range,uSun:lw(.80,.42,-.42),uSunC:[5.2,4.2,3.3],uSky:[.34,.34,.70],uHor:[.36,.30,.44],uGnd:[.10,.09,.20],uL2:lw(-.7,.5,-.5),uL2C:[.34,.36,.62],uL3:lw(.1,-.9,.2),uL3C:[.30,.24,.42],uEnvI:.35};},
 girl(f,cam,pc,t){return riderItem(f,cam,pc,t);},
 map:['storm_coast.webp',-1.10,6.6,3.0,6.4],land:[2,.85,.34,.62],tint:[1.0,1.0,.95],shutter:[[2000,.15],[2024,.15],[2060,.28],[2100,.32],[2126,.9],[2208,1]],
 // way per frame of the sea side and of the other side, in units of the distance to the layer: one flight that gathers speed evenly, so both change together
 speed:[[[1990,.42],[2060,.46],[2120,.62],[2170,.74],[2218,.76]],[[1990,1.05],[2060,1.15],[2120,1.55],[2170,1.85],[2218,1.90]]],
 speedJ:[[[1990,.20],[2060,.22],[2150,.24],[2218,.60]],[[1990,.46],[2050,.42],[2150,.32],[2218,.62]]],
 // the fine part, [sea side, other side]. size of a tile of cloud tops, long: how much longer it is along the flight; mid, small: the same tops at .37 and .14 of the size [share in the outline, in the light]
 // map: strength of the coarse map, own: share of the large shapes left to the map, warp: how far the tops bend it. far: where the fine part ends. level, range: brightness at which half the layer is cloud, and how fast that changes
 // edge: softness of the outlines [lying still, rushing past]. deep: contrast between cloud and gap, light: of the relief, warm: how much warmer the lit sides are. band: far clouds at the horizon [width and height of a tile in degrees, strength, up to this height]
 puffs:{size:[4,7],long:[2.6,2.6],mid:[.45,.6],small:[.15,.3],map:[1.2,1.1],own:.9,warp:[.05,.10],far:22,level:[.42,.50],range:.7,edge:[.42,1.2],deep:[5,3.8],light:[.7,.6],warm:.9,band:[34,6,.5,4]},
 streak:f=>.04+.45*sstep(2116,2142,f),bolts:BOLTH,
 // cloud fronts (see StormLayers.fronts). s: strength, side: 1 cloud on the right hand of the course, -1 on the left. size: of the tile of tops in px, flat: how much the tops are pressed flat, bulge: how far they push the outline (share of the size), relief: how much the small tops show
 // rim: [width, brightness] of the lit edge, body: [width, darkness] of the shade behind it, dark: [width, depth] of the shade in front of it, gold: how golden the rim is
 // three golden edges on the floor, the crest that comes up at the right, the line of cloud at the horizon
 fronts:[{at:2020,way:1,far:.055,p:[[800,400],[825,463],[865,508],[908,548]],s:1,side:-1,size:260,flat:1.5,bulge:.06,relief:.35,rim:[34,.42],body:[60,.04],dark:[60,.10],gold:1},
  {at:2020,way:1,far:.055,p:[[940,490],[988,535],[983,595],[1015,650],[1045,722]],s:1,side:-1,size:300,flat:1.5,bulge:.06,relief:.35,rim:[42,.42],body:[70,.05],dark:[50,.10],gold:1},
  {at:2060,way:1,far:.055,p:[[905,425],[950,452],[1000,500],[1080,540],[1180,600]],s:.55,side:-1,size:300,flat:1.5,bulge:.06,relief:.35,rim:[50,.34],body:[70,.05],dark:[60,.09],gold:1},
  {at:2104,way:1,far:.034,depth:1,p:[[950,392],[1030,402],[1110,432],[1190,474],[1300,540]],s:1,side:1,size:380,flat:1.6,bulge:.04,relief:.4,rim:[15,.30],body:[60,.16],dark:[30,.05],gold:.9},
  {at:2060,still:1,p:[[-160,364],[224,361],[480,362],[704,359],[864,350],[1032,342],[1440,352]],
   s:1,side:1,size:420,flat:3,bulge:.012,relief:.2,rim:[4,.16],body:[20,.05],dark:[30,.02],gold:.4}],
 // way over the coast, in units of the height above the sea: even, too
 gnd:[[1990,.525],[2218,4.515]]};
