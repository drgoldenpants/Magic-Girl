// ---------- the race straight goes on in the city (the one flight only): from where the start grid ends to the boulevard, seen from the air while she climbs away from the race. Rails, wire fences, kerbs, boards, masts with flood lights and three
// footbridges stand here in the metres of the city (39d_city_grid.js), so that the track (35_track.js) can give way to it slowly, from far to near, and nothing is left to change when the last leg takes over (39g_city_up.js).
// The start itself (gantry, pits, stands, cars) lies behind her in these pictures and is not drawn: seen from the glide of GRID.far it would stand before her a second time ----------
const RSTR={Z0:-560,Z1:-1150,
 // how much of the straight is there (0 to 1), and from which distance on: the counterpart of the track's own lamps and walls (FS_NQ, uLeft)
 go(){const l=CUP.on?GRID.left():2,n=max(0,l-1);return[min(l,1),mix(140,60,n),mix(300,170,n)];},
 at(d){const[k,a,b]=this.go();return CUP.on?k*sstep(a,b,d):1;},
 init(){if(this.road)return;GRID.init();const R=new GridGeo(),G=new GridGeo(),W=new GridGeo(),{LX,RX,HM,ZC}=GRID,z0=this.Z0,z1=this.Z1,XL=-8.2,XR=11.6;
  for(let z=420;z>-1160;z-=40){const w=max(-1160,z-40);R.rect([[LX,.03,z],[RX,.03,z],[RX,.03,w],[LX,.03,w]],0,0,RX-LX,z-w);}
  for(const[x,s]of[[XL,-1],[XR,1]]){G.band([x,0],[x,1.0],z0,z1,3,0,20);G.band([x,1.0],[x+s*.34,1.0],z0,z1,10,0,20);W.band([x+s*.2,1.0],[x+s*.2,3.4],z0,z1,4,2.4,20);for(let z=z0;z>z1;z-=8)G.bar([x+s*.25,0,z],[x+s*.25,3.4,z],.06,11);
   // kerb and a painted strip behind it
   G.quad([[x-s*1.9,.05,z0],[x-s*1.0,.07,z0],[x-s*1.0,.07,z1],[x-s*1.9,.05,z1]],[[-z0,0],[-z0,1],[-z1,1],[-z1,0]],30);G.quad([[x-s*1.0,.05,z0],[x,.05,z0],[x,.05,z1],[x-s*1.0,.05,z1]],[[-z0,0],[-z0,1],[-z1,1],[-z1,0]],31);}
  // boards along the foot of the rails, in groups with gaps between them
  for(let i=0;i<6;i++)for(const[x,s,m]of[[XL,-1,2*(i%3)+1],[XR,1,-(2*((i+1)%3)+1)]])for(let u=0;u<54;u+=9){const a=z0-14-i*96-(s>0?36:0)-u,X=x-s*.12;if(a-9<z1)break;G.quad([[X,.06,a],[X,.06,a-9],[X,.9,a-9],[X,.9,a]],[[-a,0],[9-a,0],[9-a,1],[-a,1]],19,m-s*((-a-u)%96)/100);}
  // masts in the step of those of the grid
  this.lamps=[];for(const[x,s]of[[XL-1.7,-1],[XR+1.3,1]])for(let z=z0-12-(s>0?19:0);z>z1;z-=38){G.bar([x,0,z],[x,HM-.3,z],.14,11);G.box([x-.3,0,z-.3],[x+.3,1.1,z+.3],10);const r=V.norm([.62,0,s*.78]),u=V.norm([-s*.30,.82,.42]),p=(i,j)=>V.add([x,HM,z],V.add(V.mul(r,i*1.05),V.mul(u,j*.72)));let P=[p(-1,-1),p(1,-1),p(1,1),p(-1,1)];if(V.cross(V.sub(P[1],P[0]),V.sub(P[3],P[0]))[1]>0)P=[P[1],P[0],P[3],P[2]];G.quad(P,[[0,0],[1,0],[1,1],[0,1]],13);this.lamps.push([x,HM,z]);}
  // footbridges: two towers, a deck with boards towards her, a strip of light under it
  [-716,-868,-1040].forEach((z,j)=>{const y=8.4,a=XL-2.6,b=XR+2.4;for(const x of[a,b])G.box([x-.9,0,z-1.3],[x+.9,y+2.9,z+1.3],10);G.box([a,y,z-1.2],[b,y+.4,z+1.2],10);G.box([a,y+2.7,z-1.3],[b,y+2.9,z+1.3],10);G.quad([[a+1.3,y+.12,z+1.32],[b-1.3,y+.12,z+1.32],[b-1.3,y+1.98,z+1.32],[a+1.3,y+1.98,z+1.32]],[[0,0],[1,0],[1,1],[0,1]],27,(b-a-2.6)/1.86);
   const n=3,s=(b-a-3)/n;for(let i=0;i<n;i++){const x=a+1.5+i*s,k=j*3+i+1;G.quad([[x+.2,y+.2,z+1.32],[x+s-.2,y+.2,z+1.32],[x+s-.2,y+1.9,z+1.32],[x+.2,y+1.9,z+1.32]],[[k*9+.2,0],[k*9+8.8,0],[k*9+8.8,1],[k*9+.2,1]],9,1);}
   G.quad([[a+1.5,y-.02,z-.2],[b-1.5,y-.02,z-.2],[b-1.5,y-.02,z+.2],[a+1.5,y-.02,z+.2]],[[0,0],[1,0],[1,1],[0,1]],6,2.0);});
  this.road=R.mesh();this.solid=G.mesh();this.wire=W.mesh();
  // the shader of the grid with a share and a distance; from above the asphalt is greyer and its patches are finer than one can see
  this.p=new Prog('rstraight',FS_GRID.replace('uniform float uT,','uniform vec3 uGw;uniform float uT,').replace(' if(uPass<.5&&a<.99&&k!=4)a=1.;',` if(k==0){float g=dot(c,vec3(.3,.5,.2)),fr=smoothstep(60.,260.,z);c=mix(c,mix(g,104.,.45*fr)*vec3(.80,.86,.95),.35+.55*fr);}
 if(k==30){float s=step(.5,fract(u/3.)),f=smoothstep(.25,.7,fwidth(u/3.));c=mix(mix(vec3(178.,40.,36.),vec3(206.,214.,220.),s),vec3(192.,127.,128.),f)*(.86+.2*n2(vec2(u*.6,v*3.)));E=.35+.65*E;}
 if(k==31){c=vec3(20.,88.,124.)*(.8+.3*n2(vec2(u*.3,v*4.)));E=.35+.65*E;}
 if(uPass<.5&&a<.99&&k!=4)a=1.;`).replace('oC=vec4(toTrack(L)*a,a)','if(uGw.x<1.99)a*=uGw.x*smoothstep(uGw.y,uGw.z,z);oC=vec4(toTrack(L)*a,a)'),VS_GRID);},
 draw(X){this.init();const g=CUP.on?this.go():[2,0,1],U={...GRID.uni(X.cam,X.pcam,X.t,60,{off:[0,GRID.Y,0],hz:.40}),uTk:0};gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  this.p.use({...U,uPass:0,uGw:[2,0,1]});this.road.draw();if(g[0]<=0)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.p.use({uGw:g});this.solid.draw();gl.depthMask(false);this.p.use({uPass:1});this.wire.draw();gl.depthMask(true);gl.disable(gl.BLEND);},
 glow(X){this.init();const a=[],e=X.cam.pos;for(const p of this.lamps){const d=Math.hypot(p[0]-e[0],p[1]+GRID.Y-e[1],p[2]-e[2]),w=this.at(d);if(w>0)a.push(...p,8.5,.50*w,.78*w,1.1*w,0,...p,1.9,1.1*w,1.3*w,1.5*w,0);}if(!a.length)return;
  blendAdd();GRID.pg.use({uHard:1,uEye:V.sub(e,[0,GRID.Y,0]),uVP:X.cam.vp,uOff:[0,GRID.Y,0],uAsp:ASP,uF:X.cam.F,uDep:POST.black});gl.bindVertexArray(GRID.gv);gl.bindBuffer(gl.ARRAY_BUFFER,GRID.gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,a.length/8);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};
