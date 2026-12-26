// ---------- the harbour beside the race (the one flight only): behind the barrier on the right lie yachts with their sterns to the track, in front of them a promenade with palms and lamps.
// They are the boats and palms of the city (39a), in the city's light and air; O: what has to be added to a place of the track (road at 0, the way to -z, x from the axis of the road) to land in the city's harbour ----------
const HARB={O:[85,2.1,1100],W0:392,W1:772,
 build(){journeyScene('E');const S=CITY.part.sea,D_=S.L.D,Bunch=S.boats[0].b.constructor,R=rng(8821),[ox,oy,oz]=this.O,I={},L=[],put=(k,x,w,head,sc)=>{const d=D_[k],r2=.55+.45*R(),X=x+ox,Z=oz-w,c=cos(head),s=sin(head);(I[k]||=[]).push(X,0,Z,head,sc,R(),r2,0);
   for(const[px,py,pz,r,col,int]of d.pts){if(col[0]===.1&&col[1]===.75)continue;const q=int*1.25;L.push(X+(c*px+s*pz)*sc,py*sc,Z+(-s*px+c*pz)*sc,r,col[0]*q,col[1]*q,col[2]*q,0);}};
  // first row, sterns to the quay (no sailing yachts: palms and barrier hide their hulls, only thin lines would stand in the sky); behind them a second one at a jetty, with many masts
  for(let w=this.W0;w<this.W1;){const r=R(),k=r<.16?'m85':r<.40?'m65':r<.66?'m55':'m42',d=D_[k],sc=.92+.16*R();w+=d.B*sc/2;put(k,63+d.L*sc/2,w,PI/2,sc);w+=d.B*sc/2+1.6+R()*1.2;}
  for(let w=this.W0+20;w<this.W1+60;){const r=R(),k=r<.34?'sk':r<.62?'s16':r<.8?'m42':'m55',d=D_[k],sc=.95+.25*R();w+=d.B*sc/2;put(k,172+d.L*sc/2,w,PI/2,sc);w+=d.B*sc/2+2.5+R()*4;}
  this.boats=S.boats.filter(b=>1)&&Object.keys(I).map(k=>({b:new Bunch(I[k],D_[k].G,S.L.lo[k].G,max(D_[k].L*.6,D_[k].top*.75),130),u:CITY.fleetU(D_[k])}));
  // promenade: palms in two rows, lamps between them; light from the ground in their crowns
  const p=[];for(let w=this.W0-10;w<this.W1+30;w+=11.5){p.push(ox+52.5+R(),oy-.2,oz-w-R()*2,R()*7,.9+R()*.35,R(),R(),1);if(R()<.7)p.push(ox+58.5,oy-.2,oz-w-5.7,R()*7,.75+R()*.3,R(),R(),1);
   L.push(ox+55.5,oy+4.6,oz-w-5.7,.17,1*2.6,.66*2.6,.32*2.6,0);L.push(ox+60.6,oy+.7,oz-w,.10,1*1.5,.62*1.5,.28*1.5,0);}
  const g=S.green.find(g=>g.refl);if(g){const b=Object.create(g.m);b.n=p.length/8;b.d=new Float32Array(p);b.b=new Float32Array(p.length);b.dist=1e9;this.palms=b;}
  this.lm=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3],new Float32Array(L),[4,4]);this.S=S;
  this.pc=new Prog('harbin',FS_HARBIN);},
 // depth of what the track has already drawn, so that boats stand behind barriers and masts
 under(cc){fsqDepth(this.pd||=new Prog('harbz',FS_HARBZ),cc);},
 draw(cc,pc,A,B,f){if(f<895||f>1050)return;if(!this.S)this.build();const S=this.S,E=SCENES.E,P=POST,O=[A.lane+this.O[0],this.O[1],this.O[2]],Q=[B.lane+this.O[0],this.O[1],this.O[2]],mv=(c,o)=>({...c,pos:V.add(c.pos,o),w:M.mul(M.tr(...o),c.w),view:M.mul(c.view,M.tr(-o[0],-o[1],-o[2])),vp:M.mul(c.vp,M.tr(-o[0],-o[1],-o[2]))}),cam=mv(cc,O),pcam=mv(pc,Q),fc=4812+f-784,X={f:fc,t:fc/FPS,cam,pcam,pass:'main',vis:frustum(cam.vp),u:E.uni(cam,pcam,fc)};
  E.rt.bind([0,0,0,0]);this.under(cc);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
  for(const m of this.boats){S.pb.use({...X.u,...m.u});m.b.draw(X,false);}if(this.palms){S.pi.use(X.u);this.palms.draw(X);}
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);S.pl.use(X.u);this.lm.draw();gl.disable(gl.BLEND);gl.depthMask(true);
  E.rt.resolve();P.env.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(this.pc,{uC:E.rt.tex[0],uV:E.rt.tex[1],uG:GRID.hor?GRID.hor.tr:P.black,uGn:this.gn});gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);},
 gn:1};
const FS_HARBZ=`in vec2 uv;uniform sampler2D uV;uniform vec2 uP;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){float z=texture(uV,uv).z;z=z<=0.?3900.:min(z,3900.);gl_FragDepth=clamp(.5+.5*(uP.y/z-uP.x),0.,1.);oC=vec4(0.);oV=vec4(0.);}`;
const FS_HARBIN=`in vec2 uv;uniform sampler2D uC,uV;uniform float uGn;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){oC=texture(uC,uv);oV=texture(uV,uv);if(oC.a<=0.&&dot(oC.rgb,vec3(1.))<=0.)discard;oC.rgb*=uGn;}`;
// writes the distances of the track's picture as depth into the bound target (near .2, far 4000 as in SCENES.F.rig)
function fsqDepth(p,cc){const m=M.persp(cc.F,ASP,.2,4000);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);gl.depthMask(true);gl.colorMask(false,false,false,false);fsq(p,{uV:POST.env.tex[1],uP:[m[10],m[14]]});gl.colorMask(true,true,true,true);}
